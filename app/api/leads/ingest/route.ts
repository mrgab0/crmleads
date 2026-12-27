import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { isDatabaseConfigured } from '@/lib/runtime-config';
import {
  listDemoContacts,
  normalizePhoneNumber,
  upsertDemoLead,
} from '@/lib/demo-store';
import { Contact } from '@/models/Contact';
import type { ContactStatus, PipelineStage } from '@/types';

const VALID_STAGES: PipelineStage[] = [
  'nuevo',
  'contactado',
  'calificado',
  'propuesta',
  'negociacion',
  'ganado',
  'perdido',
];

const VALID_STATUSES: ContactStatus[] = ['lead', 'prospect', 'client', 'lost'];

function getExpectedApiKey(): string {
  return (process.env.CRM_INGEST_API_KEY || 'crmleads_secret_key_2026').trim();
}

function isAuthorizedRequest(req: NextRequest): boolean {
  const expected = getExpectedApiKey();
  const headerKey = (req.headers.get('x-api-key') || '').trim();
  const authHeader = (req.headers.get('authorization') || '').trim();
  const bearerKey = authHeader.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : '';

  return headerKey === expected || bearerKey === expected;
}

interface RawLeadPayload {
  name?: string;
  phone?: string;
  email?: string;
  company?: string;
  position?: string;
  website?: string;
  status?: string;
  pipelineStage?: string;
  dealValue?: number | string;
  tags?: string[] | string;
  marketingConsent?: {
    email?: boolean;
    whatsapp?: boolean;
    sms?: boolean;
  };
  note?: string;
  score?: number | string;
  source?: string;
}

function normalizeLeadInput(raw: RawLeadPayload) {
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  const phone = typeof raw.phone === 'string' ? normalizePhoneNumber(raw.phone) : '';

  const stage =
    typeof raw.pipelineStage === 'string' &&
    VALID_STAGES.includes(raw.pipelineStage as PipelineStage)
      ? (raw.pipelineStage as PipelineStage)
      : 'nuevo';

  const status =
    typeof raw.status === 'string' &&
    VALID_STATUSES.includes(raw.status as ContactStatus)
      ? (raw.status as ContactStatus)
      : 'lead';

  const tags: string[] = Array.isArray(raw.tags)
    ? raw.tags.map((t) => String(t).trim()).filter(Boolean)
    : typeof raw.tags === 'string'
    ? raw.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  if (raw.score !== undefined && raw.score !== null && raw.score !== '') {
    const scoreTag = `Score-${raw.score}`;
    if (!tags.includes(scoreTag)) tags.push(scoreTag);
  }

  const parsedDealValue =
    raw.dealValue !== undefined && raw.dealValue !== null && raw.dealValue !== ''
      ? Number(raw.dealValue)
      : undefined;

  const dealValue =
    parsedDealValue !== undefined && !Number.isNaN(parsedDealValue)
      ? parsedDealValue
      : undefined;

  const notePrefix = raw.source ? `[${raw.source}] ` : '';
  const note =
    typeof raw.note === 'string' && raw.note.trim()
      ? `${notePrefix}${raw.note.trim()}`
      : undefined;

  return {
    name,
    phone,
    email: typeof raw.email === 'string' ? raw.email.trim().toLowerCase() : undefined,
    company: typeof raw.company === 'string' ? raw.company.trim() : undefined,
    position: typeof raw.position === 'string' ? raw.position.trim() : undefined,
    website: typeof raw.website === 'string' ? raw.website.trim() : undefined,
    status,
    pipelineStage: stage,
    dealValue,
    tags,
    marketingConsent: raw.marketingConsent,
    note,
    source: typeof raw.source === 'string' ? raw.source.trim() : 'Ingest API',
  };
}

export async function GET(req: NextRequest) {
  if (!isAuthorizedRequest(req)) {
    return NextResponse.json(
      {
        error: 'No autorizado',
        hint: 'Envía la cabecera x-api-key o Authorization: Bearer <CRM_INGEST_API_KEY>',
      },
      { status: 401 }
    );
  }

  if (!isDatabaseConfigured()) {
    const data = listDemoContacts({ today: true, limit: 100 });
    return NextResponse.json({
      status: 'ok',
      mode: 'demo',
      endpoint: '/api/leads/ingest',
      todayLeads: data.contacts,
      total: data.total,
    });
  }

  await connectToDatabase();
  const since = new Date(Date.now() - 24 * 3_600_000);
  const contacts = await Contact.find({
    $or: [{ createdAt: { $gte: since } }, { lastContact: { $gte: since } }],
  })
    .sort({ lastContact: -1, createdAt: -1 })
    .limit(100)
    .lean();

  return NextResponse.json({
    status: 'ok',
    mode: 'mongodb',
    endpoint: '/api/leads/ingest',
    todayLeads: contacts,
    total: contacts.length,
  });
}

export async function POST(req: NextRequest) {
  if (!isAuthorizedRequest(req)) {
    return NextResponse.json(
      { error: 'No autorizado: x-api-key inválida o ausente' },
      { status: 401 }
    );
  }

  try {
    const payload = await req.json();
    const items: RawLeadPayload[] = Array.isArray(payload) ? payload : [payload];

    if (items.length === 0) {
      return NextResponse.json(
        { error: 'El payload no contiene leads' },
        { status: 400 }
      );
    }

    let created = 0;
    let updated = 0;
    let skipped = 0;
    const results: Array<{
      phone: string;
      action: 'created' | 'updated' | 'skipped';
      reason?: string;
      id?: string;
    }> = [];

    const useMongo = isDatabaseConfigured();
    if (useMongo) {
      await connectToDatabase();
    }

    for (const raw of items) {
      const lead = normalizeLeadInput(raw || {});
      if (!lead.name || !lead.phone) {
        skipped++;
        results.push({
          phone: lead.phone || '',
          action: 'skipped',
          reason: 'name y phone son obligatorios',
        });
        continue;
      }

      if (!useMongo) {
        const res = upsertDemoLead(lead);
        if (res.action === 'created') created++;
        else updated++;
        results.push({
          phone: res.contact.phone,
          action: res.action,
          id: res.contact._id,
        });
        continue;
      }

      const dateTag = `Fecha: ${new Date().toISOString().slice(0, 10)}`;
      const mergedTags = Array.from(
        new Set([...lead.tags, 'Ingest-Externo', dateTag])
      );

      const existing = await Contact.findOne({ phone: lead.phone });

      if (existing) {
        existing.name = lead.name || existing.name;
        if (lead.email) existing.email = lead.email;
        if (lead.company) existing.company = lead.company;
        if (lead.position) existing.position = lead.position;
        if (lead.website) existing.website = lead.website;
        if (lead.status) existing.status = lead.status;
        if (lead.pipelineStage) existing.pipelineStage = lead.pipelineStage;
        if (lead.dealValue !== undefined) existing.dealValue = lead.dealValue;
        if (lead.marketingConsent) {
          existing.marketingConsent = {
            email: lead.marketingConsent.email ?? existing.marketingConsent.email,
            whatsapp:
              lead.marketingConsent.whatsapp ?? existing.marketingConsent.whatsapp,
            sms: lead.marketingConsent.sms ?? existing.marketingConsent.sms,
          };
        }

        existing.tags = Array.from(
          new Set([...(existing.tags || []), ...mergedTags])
        );

        if (lead.note) {
          existing.notes.push({
            text: lead.note,
            author: lead.source || 'Ingest API',
            createdAt: new Date(),
          });
        }

        existing.lastContact = new Date();
        await existing.save();

        updated++;
        results.push({
          phone: existing.phone,
          action: 'updated',
          id: String(existing._id),
        });
      } else {
        const newContact = await Contact.create({
          name: lead.name,
          phone: lead.phone,
          email: lead.email || undefined,
          company: lead.company || undefined,
          position: lead.position || undefined,
          website: lead.website || undefined,
          status: lead.status,
          pipelineStage: lead.pipelineStage,
          dealValue: lead.dealValue ?? 0,
          tags: mergedTags,
          marketingConsent: {
            email: lead.marketingConsent?.email ?? true,
            whatsapp: lead.marketingConsent?.whatsapp ?? true,
            sms: lead.marketingConsent?.sms ?? false,
          },
          notes: lead.note
            ? [
                {
                  text: lead.note,
                  author: lead.source || 'Ingest API',
                  createdAt: new Date(),
                },
              ]
            : [],
          lastContact: new Date(),
        });

        created++;
        results.push({
          phone: newContact.phone,
          action: 'created',
          id: String(newContact._id),
        });
      }
    }

    return NextResponse.json(
      {
        success: true,
        mode: useMongo ? 'mongodb' : 'demo',
        created,
        updated,
        skipped,
        results,
      },
      { status: created > 0 && updated === 0 ? 201 : 200 }
    );
  } catch (error: unknown) {
    console.error('Error en /api/leads/ingest:', error);
    return NextResponse.json(
      { error: 'Error al procesar los leads' },
      { status: 500 }
    );
  }
}
