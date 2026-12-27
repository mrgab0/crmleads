import type {
  CallRecord,
  CampaignRecord,
  ContactNote,
  ContactRecord,
  ContactStatus,
  MarketingConsent,
  MessageRecord,
  PipelineStage,
} from '@/types';

interface DemoStoreState {
  contacts: ContactRecord[];
  calls: CallRecord[];
  messages: MessageRecord[];
  campaigns: CampaignRecord[];
}

declare global {
  // eslint-disable-next-line no-var
  var __crmLeadsDemoStore: DemoStoreState | undefined;
}

function createInitialState(): DemoStoreState {
  const now = Date.now();
  const minsAgo = (m: number) => new Date(now - m * 60_000).toISOString();
  const hoursAgo = (h: number) => new Date(now - h * 3_600_000).toISOString();
  const daysAgo = (d: number) => new Date(now - d * 86_400_000).toISOString();

  const contacts: ContactRecord[] = [
    {
      _id: 'demo-contact-1',
      name: 'Sofía Mendoza',
      phone: '+525512345678',
      email: 'sofia.mendoza@techlatam.io',
      company: 'TechLatam Solutions',
      position: 'Directora Comercial',
      website: 'https://techlatam.io',
      status: 'prospect',
      pipelineStage: 'propuesta',
      dealValue: 4500,
      tags: ['VIP', 'SaaS', 'Enterprise'],
      marketingConsent: { email: true, whatsapp: true, sms: false },
      notes: [
        {
          _id: 'note-1',
          text: 'Solicitó propuesta anual para 15 licencias de agente.',
          author: 'Administrador',
          createdAt: hoursAgo(3),
        },
      ],
      lastContact: minsAgo(25),
      createdAt: daysAgo(5),
      updatedAt: minsAgo(25),
    },
    {
      _id: 'demo-contact-2',
      name: 'Carlos Navarro',
      phone: '+34612345678',
      email: 'c.navarro@inmoplus.es',
      company: 'InmoPlus Grupo',
      position: 'Gerente de Ventas',
      status: 'lead',
      pipelineStage: 'calificado',
      dealValue: 2200,
      tags: ['Inbound WhatsApp', 'Inmobiliaria'],
      marketingConsent: { email: true, whatsapp: true, sms: false },
      notes: [
        {
          _id: 'note-2',
          text: '💬 Primer mensaje entrante de WhatsApp: "Hola, me interesa agendar una demo del softphone."',
          author: 'Sistema',
          createdAt: hoursAgo(2),
        },
      ],
      lastContact: minsAgo(45),
      createdAt: daysAgo(2),
      updatedAt: minsAgo(45),
    },
    {
      _id: 'demo-contact-3',
      name: 'Valentina Rojas',
      phone: '+573109876543',
      email: 'vrojas@clinicaandes.co',
      company: 'Clínica Los Andes',
      position: 'Coordinadora de Atención',
      status: 'client',
      pipelineStage: 'ganado',
      dealValue: 6800,
      tags: ['VIP', 'Salud', 'Activo'],
      marketingConsent: { email: true, whatsapp: true, sms: true },
      notes: [
        {
          _id: 'note-3',
          text: 'Contrato cerrado. Implementación iniciada esta semana.',
          author: 'Administrador',
          createdAt: daysAgo(1),
        },
      ],
      lastContact: hoursAgo(5),
      createdAt: daysAgo(14),
      updatedAt: hoursAgo(5),
    },
    {
      _id: 'demo-contact-4',
      name: 'Diego Herrera',
      phone: '+5491155551234',
      email: 'dherrera@fintechsur.com',
      company: 'Fintech Sur',
      position: 'Head of Growth',
      status: 'lead',
      pipelineStage: 'nuevo',
      dealValue: 1500,
      tags: ['Fintech', 'Urgente'],
      marketingConsent: { email: true, whatsapp: false, sms: false },
      notes: [],
      lastContact: hoursAgo(12),
      createdAt: daysAgo(1),
      updatedAt: hoursAgo(12),
    },
    {
      _id: 'demo-contact-5',
      name: 'Lucía Fernández',
      phone: '+13055550199',
      email: 'lucia@miamiretail.com',
      company: 'Miami Retail Corp',
      position: 'Operations Lead',
      status: 'prospect',
      pipelineStage: 'negociacion',
      dealValue: 3800,
      tags: ['Retail', 'USA'],
      marketingConsent: { email: true, whatsapp: true, sms: false },
      notes: [
        {
          _id: 'note-4',
          text: 'Revisando términos de SLA con su equipo legal.',
          author: 'Administrador',
          createdAt: daysAgo(1),
        },
      ],
      lastContact: daysAgo(1),
      createdAt: daysAgo(7),
      updatedAt: daysAgo(1),
    },
  ];

  const calls: CallRecord[] = [
    {
      _id: 'demo-call-1',
      from: '+15550000000',
      to: '+525512345678',
      direction: 'outbound',
      status: 'completed',
      duration: 214,
      createdAt: minsAgo(25),
      updatedAt: minsAgo(21),
    },
    {
      _id: 'demo-call-2',
      from: '+573109876543',
      to: '+15550000000',
      direction: 'inbound',
      status: 'completed',
      duration: 145,
      createdAt: hoursAgo(5),
      updatedAt: hoursAgo(5),
    },
    {
      _id: 'demo-call-3',
      from: '+15550000000',
      to: '+5491155551234',
      direction: 'outbound',
      status: 'no-answer',
      duration: 0,
      createdAt: hoursAgo(12),
      updatedAt: hoursAgo(12),
    },
  ];

  const messages: MessageRecord[] = [
    {
      _id: 'demo-msg-1',
      from: '+34612345678',
      to: '+15550000000',
      body: 'Hola, vi su plataforma CRMLeads y me interesa agendar una demo del softphone.',
      direction: 'inbound',
      status: 'received',
      createdAt: minsAgo(48),
      updatedAt: minsAgo(48),
    },
    {
      _id: 'demo-msg-2',
      from: '+15550000000',
      to: '+34612345678',
      body: '¡Hola Carlos! Con gusto. ¿Te queda bien hoy por la tarde para mostrarte cómo funciona?',
      direction: 'outbound',
      status: 'read',
      createdAt: minsAgo(45),
      updatedAt: minsAgo(45),
    },
    {
      _id: 'demo-msg-3',
      from: '+525512345678',
      to: '+15550000000',
      body: 'Recibimos la cotización por correo, la estamos revisando con dirección.',
      direction: 'inbound',
      status: 'received',
      createdAt: minsAgo(15),
      updatedAt: minsAgo(15),
    },
  ];

  const campaigns: CampaignRecord[] = [
    {
      _id: 'demo-camp-1',
      name: 'Seguimiento VIP Q4',
      channel: 'email',
      subject: 'Novedades y beneficios exclusivos CRMLeads',
      content: 'Hola, te compartimos las nuevas capacidades multicanal de CRMLeads.',
      targetTags: ['VIP'],
      status: 'completed',
      totalRecipients: 2,
      sentCount: 2,
      createdAt: daysAgo(3),
    },
  ];

  return { contacts, calls, messages, campaigns };
}

function getStore(): DemoStoreState {
  if (!global.__crmLeadsDemoStore) {
    global.__crmLeadsDemoStore = createInitialState();
  }
  return global.__crmLeadsDemoStore;
}

export function listDemoContacts(params: {
  search?: string;
  tag?: string;
  stage?: string;
  status?: string;
  today?: boolean;
  page?: number;
  limit?: number;
}) {
  const store = getStore();
  const { search = '', tag = '', stage = '', status = '', today = false, page = 1, limit = 50 } = params;
  const sinceMs = Date.now() - 24 * 3_600_000;

  const q = search.trim().toLowerCase();
  const filtered = store.contacts
    .filter((c) => {
      if (q) {
        const match =
          c.name.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          (c.email && c.email.toLowerCase().includes(q)) ||
          (c.company && c.company.toLowerCase().includes(q));
        if (!match) return false;
      }
      if (tag && !c.tags.includes(tag)) return false;
      if (stage && c.pipelineStage !== stage) return false;
      if (status && c.status !== status) return false;
      if (today) {
        const createdMs = new Date(c.createdAt).getTime();
        const lastContactMs = c.lastContact ? new Date(c.lastContact).getTime() : 0;
        if (createdMs < sinceMs && lastContactMs < sinceMs) return false;
      }
      return true;
    })
    .sort((a, b) => {
      const dateA = new Date(a.lastContact || a.createdAt).getTime();
      const dateB = new Date(b.lastContact || b.createdAt).getTime();
      return dateB - dateA;
    });

  const total = filtered.length;
  const skip = (page - 1) * limit;
  const contacts = filtered.slice(skip, skip + limit);
  const tagSet = new Set<string>();
  store.contacts.forEach((c) => c.tags.forEach((t) => tagSet.add(t)));

  return {
    contacts,
    total,
    page,
    totalPages: Math.ceil(total / limit) || 1,
    availableTags: Array.from(tagSet),
  };
}

export function createDemoContact(input: {
  name: string;
  phone: string;
  email?: string;
  company?: string;
  position?: string;
  website?: string;
  status?: ContactStatus;
  pipelineStage?: PipelineStage;
  dealValue?: number;
  tags?: string[];
  note?: string;
  author?: string;
}): { contact?: ContactRecord; conflict?: boolean } {
  const store = getStore();
  const cleanPhone = input.phone.trim();

  if (store.contacts.some((c) => c.phone === cleanPhone)) {
    return { conflict: true };
  }

  const now = new Date().toISOString();
  const notes: ContactNote[] = input.note
    ? [
        {
          _id: `note-${Date.now()}`,
          text: input.note,
          author: input.author || 'Agente',
          createdAt: now,
        },
      ]
    : [];

  const contact: ContactRecord = {
    _id: `demo-contact-${Date.now()}`,
    name: input.name.trim(),
    phone: cleanPhone,
    email: input.email ? input.email.trim().toLowerCase() : undefined,
    company: input.company ? input.company.trim() : undefined,
    position: input.position ? input.position.trim() : undefined,
    website: input.website ? input.website.trim() : undefined,
    status: input.status || 'lead',
    pipelineStage: input.pipelineStage || 'nuevo',
    dealValue: input.dealValue ? Number(input.dealValue) : 0,
    tags: Array.isArray(input.tags) ? input.tags : [],
    marketingConsent: { email: true, whatsapp: true, sms: false },
    notes,
    lastContact: now,
    createdAt: now,
    updatedAt: now,
  };

  store.contacts.unshift(contact);
  return { contact };
}

export function getDemoContactById(id: string): ContactRecord | null {
  return getStore().contacts.find((c) => c._id === id) || null;
}

export function updateDemoContactById(
  id: string,
  updates: Partial<{
    name: string;
    phone: string;
    email: string;
    company: string;
    position: string;
    website: string;
    status: ContactStatus;
    pipelineStage: PipelineStage;
    dealValue: number;
    tags: string[];
    marketingConsent: MarketingConsent;
  }>
): ContactRecord | null {
  const store = getStore();
  const idx = store.contacts.findIndex((c) => c._id === id);
  if (idx === -1) return null;

  const updated: ContactRecord = {
    ...store.contacts[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  store.contacts[idx] = updated;
  return updated;
}

export function deleteDemoContactById(id: string): boolean {
  const store = getStore();
  const initialLen = store.contacts.length;
  store.contacts = store.contacts.filter((c) => c._id !== id);
  return store.contacts.length < initialLen;
}

export function addDemoContactNote(
  id: string,
  text: string,
  author: string
): ContactNote[] | null {
  const store = getStore();
  const contact = store.contacts.find((c) => c._id === id);
  if (!contact) return null;

  const now = new Date().toISOString();
  contact.notes.push({
    _id: `note-${Date.now()}`,
    text,
    author,
    createdAt: now,
  });
  contact.lastContact = now;
  contact.updatedAt = now;
  return contact.notes;
}

export function listDemoCalls(page = 1, limit = 20) {
  const store = getStore();
  const sorted = [...store.calls].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const total = sorted.length;
  const skip = (page - 1) * limit;
  return {
    calls: sorted.slice(skip, skip + limit),
    total,
    page,
    totalPages: Math.ceil(total / limit) || 1,
  };
}

export function createDemoCall(input: {
  from?: string;
  to: string;
  direction?: 'inbound' | 'outbound';
  status?: CallRecord['status'];
  duration?: number;
}): CallRecord {
  const store = getStore();
  const now = new Date().toISOString();
  const newCall: CallRecord = {
    _id: `demo-call-${Date.now()}`,
    from: input.from || '+15550000000',
    to: input.to,
    direction: input.direction || 'outbound',
    status: input.status || 'completed',
    duration: input.duration || 0,
    createdAt: now,
    updatedAt: now,
  };
  store.calls.unshift(newCall);

  // Actualizar lastContact del contacto si coincide por teléfono
  const contact = store.contacts.find((c) => c.phone === input.to || c.phone === input.from);
  if (contact) {
    contact.lastContact = now;
    contact.updatedAt = now;
  }

  return newCall;
}

export function listDemoWhatsAppConversations(senderPhone = '+15550000000') {
  const store = getStore();
  const cleanSender = senderPhone.replace('whatsapp:', '').trim() || '+15550000000';
  const map = new Map<
    string,
    { _id: string; lastMessage: MessageRecord; unreadCount: number }
  >();

  const sorted = [...store.messages].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  for (const msg of sorted) {
    const contactPhone = msg.direction === 'inbound' ? msg.from : msg.to;
    if (contactPhone === cleanSender) continue;

    const existing = map.get(contactPhone);
    const isUnread = msg.direction === 'inbound' && msg.status === 'received';

    if (!existing) {
      map.set(contactPhone, {
        _id: contactPhone,
        lastMessage: msg,
        unreadCount: isUnread ? 1 : 0,
      });
    } else if (isUnread) {
      existing.unreadCount += 1;
    }
  }

  return Array.from(map.values());
}

export function getDemoWhatsAppMessages(phone: string): MessageRecord[] {
  const store = getStore();
  const cleanPhone = decodeURIComponent(phone).replace('whatsapp:', '').trim();

  const msgs = store.messages
    .filter((m) => m.from === cleanPhone || m.to === cleanPhone)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  // Marcar mensajes entrantes como leídos
  for (const m of msgs) {
    if (m.from === cleanPhone && m.direction === 'inbound' && m.status === 'received') {
      m.status = 'read';
    }
  }

  return msgs;
}

export function createDemoWhatsAppMessage(input: {
  from?: string;
  to: string;
  body?: string;
  mediaUrl?: string;
}): MessageRecord {
  const store = getStore();
  const cleanTo = input.to.replace('whatsapp:', '').trim();
  const cleanFrom = (input.from || '+15550000000').replace('whatsapp:', '').trim() || '+15550000000';
  const now = new Date().toISOString();

  const msg: MessageRecord = {
    _id: `demo-msg-${Date.now()}`,
    from: cleanFrom,
    to: cleanTo,
    body: input.body ? input.body.trim() : undefined,
    mediaUrl: input.mediaUrl,
    direction: 'outbound',
    status: 'sent',
    messageSid: `mock-${Date.now()}`,
    createdAt: now,
    updatedAt: now,
  };

  store.messages.push(msg);

  const contact = store.contacts.find((c) => c.phone === cleanTo);
  if (contact) {
    contact.lastContact = now;
    contact.updatedAt = now;
  }

  return msg;
}

export function listDemoCampaigns(): CampaignRecord[] {
  return [...getStore().campaigns].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function createDemoCampaign(input: {
  name: string;
  channel: 'email' | 'whatsapp';
  subject?: string;
  content: string;
  targetTags?: string[];
}) {
  const store = getStore();
  const targetTags = Array.isArray(input.targetTags) ? input.targetTags : [];

  const recipients = store.contacts.filter((c) => {
    if (targetTags.length > 0 && !targetTags.some((t) => c.tags.includes(t))) {
      return false;
    }
    if (input.channel === 'email') {
      return Boolean(c.email) && c.marketingConsent.email !== false;
    }
    return Boolean(c.phone) && c.marketingConsent.whatsapp !== false;
  });

  const campaign: CampaignRecord = {
    _id: `demo-camp-${Date.now()}`,
    name: input.name,
    channel: input.channel,
    subject: input.channel === 'email' ? input.subject || 'Novedades' : undefined,
    content: input.content,
    targetTags,
    status: 'completed',
    totalRecipients: recipients.length,
    sentCount: recipients.length,
    createdAt: new Date().toISOString(),
  };

  store.campaigns.unshift(campaign);
  return { campaign, sent: recipients.length, failed: 0 };
}

export function normalizePhoneNumber(phone: string): string {
  const trimmed = phone.trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  return hasPlus ? `+${digits}` : digits;
}

export interface UpsertDemoLeadInput {
  name: string;
  phone: string;
  email?: string;
  company?: string;
  position?: string;
  website?: string;
  status?: ContactStatus;
  pipelineStage?: PipelineStage;
  dealValue?: number;
  tags?: string[];
  marketingConsent?: Partial<MarketingConsent>;
  note?: string;
  source?: string;
}

export function upsertDemoLead(input: UpsertDemoLeadInput): {
  contact: ContactRecord;
  action: 'created' | 'updated';
} {
  const store = getStore();
  const cleanPhone = normalizePhoneNumber(input.phone);
  const now = new Date().toISOString();
  const dateTag = `Fecha: ${now.slice(0, 10)}`;
  const incomingTags = Array.isArray(input.tags)
    ? input.tags.map((t) => t.trim()).filter(Boolean)
    : [];
  const mergedAutoTags = Array.from(
    new Set([...incomingTags, 'Ingest-Externo', dateTag])
  );

  const existing = store.contacts.find(
    (c) => normalizePhoneNumber(c.phone) === cleanPhone
  );

  if (existing) {
    if (input.name?.trim()) existing.name = input.name.trim();
    if (input.email?.trim()) existing.email = input.email.trim().toLowerCase();
    if (input.company?.trim()) existing.company = input.company.trim();
    if (input.position?.trim()) existing.position = input.position.trim();
    if (input.website?.trim()) existing.website = input.website.trim();
    if (input.status) existing.status = input.status;
    if (input.pipelineStage) existing.pipelineStage = input.pipelineStage;
    if (typeof input.dealValue === 'number' && !Number.isNaN(input.dealValue)) {
      existing.dealValue = input.dealValue;
    }
    if (input.marketingConsent) {
      existing.marketingConsent = {
        ...existing.marketingConsent,
        ...input.marketingConsent,
      };
    }

    existing.tags = Array.from(new Set([...(existing.tags || []), ...mergedAutoTags]));

    if (input.note?.trim()) {
      existing.notes.push({
        _id: `note-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        text: input.note.trim(),
        author: input.source || 'Ingest API',
        createdAt: now,
      });
    }

    existing.lastContact = now;
    existing.updatedAt = now;
    return { contact: existing, action: 'updated' };
  }

  const notes: ContactNote[] = input.note?.trim()
    ? [
        {
          _id: `note-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          text: input.note.trim(),
          author: input.source || 'Ingest API',
          createdAt: now,
        },
      ]
    : [];

  const contact: ContactRecord = {
    _id: `demo-contact-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name: input.name.trim(),
    phone: cleanPhone,
    email: input.email ? input.email.trim().toLowerCase() : undefined,
    company: input.company ? input.company.trim() : undefined,
    position: input.position ? input.position.trim() : undefined,
    website: input.website ? input.website.trim() : undefined,
    status: input.status || 'lead',
    pipelineStage: input.pipelineStage || 'nuevo',
    dealValue:
      typeof input.dealValue === 'number' && !Number.isNaN(input.dealValue)
        ? input.dealValue
        : 0,
    tags: mergedAutoTags,
    marketingConsent: {
      email: input.marketingConsent?.email ?? true,
      whatsapp: input.marketingConsent?.whatsapp ?? true,
      sms: input.marketingConsent?.sms ?? false,
    },
    notes,
    lastContact: now,
    createdAt: now,
    updatedAt: now,
  };

  store.contacts.unshift(contact);
  return { contact, action: 'created' };
}

