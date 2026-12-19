import { FormEvent, useState } from 'react';
import {
  AlertTriangle,
  Pencil,
  Phone,
  PhoneCall,
  Plus,
  ShieldAlert,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { EmergencyContact, SimulatedAlertLog } from '../../types';
import { formatReadingDateTime, getInitials } from '../../data/defaults';

interface EmergencyContactsViewProps {
  contacts: EmergencyContact[];
  alertLogs: SimulatedAlertLog[];
  currentBpm: number;
  onAddContact: (contact: Omit<EmergencyContact, 'id' | 'isPrimary'>) => void;
  onUpdateContact: (
    id: string,
    updates: Omit<EmergencyContact, 'id' | 'isPrimary'>,
  ) => void;
  onSetPrimary: (id: string) => void;
  onDeleteContact: (id: string) => void;
  onStartAlert: (contact: EmergencyContact) => void;
}

export function EmergencyContactsView({
  contacts,
  alertLogs,
  currentBpm,
  onAddContact,
  onUpdateContact,
  onSetPrimary,
  onDeleteContact,
  onStartAlert,
}: EmergencyContactsViewProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relation, setRelation] = useState('Family');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [callPreviewNotice, setCallPreviewNotice] = useState<string | null>(null);

  const primaryContact = contacts.find((c) => c.isPrimary) ?? contacts[0] ?? null;

  const openAddForm = () => {
    setEditingId(null);
    setName('');
    setPhone('');
    setRelation('Family');
    setShowForm(true);
  };

  const openEditForm = (contact: EmergencyContact) => {
    setEditingId(contact.id);
    setName(contact.name);
    setPhone(contact.phone);
    setRelation(contact.relation);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setName('');
    setPhone('');
    setRelation('Family');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      relation: relation.trim() || 'Contact',
    };
    if (editingId) {
      onUpdateContact(editingId, payload);
    } else {
      onAddContact(payload);
    }
    closeForm();
  };

  const handleSimulateCall = (contact: EmergencyContact) => {
    setCallPreviewNotice(
      `Simulated call preview started for ${contact.name} (${contact.phone}). No real call was placed.`,
    );
    window.setTimeout(() => setCallPreviewNotice(null), 4000);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-[#eef6f8]">
            Emergency Contacts
          </h1>
          <p className="mt-1 text-[13.5px] text-[#7f9aa6]">
            Add or edit safety contacts and test the simulated SOS alert workflow.
          </p>
        </div>

        <button
          type="button"
          onClick={() => (showForm && !editingId ? closeForm() : openAddForm())}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#5be3c8] px-4 py-2 text-[13px] font-semibold text-[#07211d] hover:bg-[#70ead2] transition-colors shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add contact</span>
        </button>
      </div>

      {/* Prominent SOS Interface Card */}
      <div className="pg-card-emergency rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#f0b45b]/35 bg-[#f0b45b]/10 px-2.5 py-0.5 text-[10.5px] font-semibold tracking-wider text-[#f0b45b] uppercase">
              <AlertTriangle className="h-3 w-3" />
              Simulated SOS interface
            </div>
            <h2 className="mt-3 text-[19px] font-semibold text-[#eef6f8]">
              Quick Emergency SOS
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#b5c2cc]">
              {primaryContact ? (
                <>
                  Ready to run a simulated alert for{' '}
                  <span className="font-semibold text-[#eef6f8]">
                    {primaryContact.name}
                  </span>{' '}
                  ({primaryContact.phone}) with your current reading of{' '}
                  <span className="font-mono font-semibold text-[#eef6f8] tabular-nums">
                    {currentBpm} BPM
                  </span>
                  . No real call or SMS will be sent.
                </>
              ) : (
                'Add at least one emergency contact below to enable the simulated SOS alert.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {primaryContact && (
              <>
                <button
                  type="button"
                  onClick={() => handleSimulateCall(primaryContact)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#82b4c8]/25 bg-[#122230]/80 px-4 py-3 text-[13px] font-semibold text-[#e2eff3] hover:bg-[#193042] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <PhoneCall className="h-4 w-4 text-[#5be3c8]" />
                  <span>Call preview</span>
                </button>
                <button
                  type="button"
                  onClick={() => onStartAlert(primaryContact)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#e55d73] px-5 py-3 text-[13.5px] font-semibold text-white shadow-[0_8px_24px_rgba(229,93,115,0.34)] hover:bg-[#f06d83] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ShieldAlert className="h-4 w-4" />
                  <span>Trigger Simulated SOS</span>
                </button>
              </>
            )}
          </div>
        </div>

        {callPreviewNotice && (
          <div className="mt-4 rounded-xl border border-[#5be3c8]/25 bg-[#0b1822]/75 px-3.5 py-2.5 text-[12.5px] text-[#8fe9d7]">
            {callPreviewNotice}
          </div>
        )}
      </div>

      {/* Add / Edit Contact Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="pg-card rounded-2xl p-5 space-y-4 border border-[#5be3c8]/25"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-semibold text-[#eef6f8]">
              {editingId ? 'Edit emergency contact' : 'Add new emergency contact'}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Close contact form"
              className="rounded-lg p-1 text-[#7f9aa6] hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 items-end">
            <div>
              <label className="block text-[12px] font-medium text-[#9fb5c0]">
                Full name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jordan Patel"
                className="mt-1.5 w-full rounded-xl border border-[#82b4c8]/20 bg-[#0b1822] px-3.5 py-2 text-[13.5px] text-[#eef6f8] placeholder:text-[#55707e] focus:border-[#5be3c8] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#9fb5c0]">
                Phone number
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 012-3456"
                className="mt-1.5 w-full rounded-xl border border-[#82b4c8]/20 bg-[#0b1822] px-3.5 py-2 font-mono text-[13.5px] text-[#eef6f8] placeholder:text-[#55707e] focus:border-[#5be3c8] focus:outline-none"
              />
            </div>
            <div className="flex items-end gap-2.5">
              <div className="flex-1">
                <label className="block text-[12px] font-medium text-[#9fb5c0]">
                  Relationship
                </label>
                <input
                  type="text"
                  value={relation}
                  onChange={(e) => setRelation(e.target.value)}
                  placeholder="Family"
                  className="mt-1.5 w-full rounded-xl border border-[#82b4c8]/20 bg-[#0b1822] px-3.5 py-2 text-[13.5px] text-[#eef6f8] focus:border-[#5be3c8] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#5be3c8] px-4 py-2 text-[13px] font-semibold text-[#07211d] hover:bg-[#70ead2] transition-colors shrink-0 cursor-pointer"
              >
                {editingId ? 'Update' : 'Save'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Contact cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {contacts.length === 0 ? (
          <div className="pg-card md:col-span-2 rounded-2xl p-8 text-center text-[13.5px] text-[#7f9aa6]">
            No emergency contacts saved yet. Add one above to enable simulated alerts.
          </div>
        ) : (
          contacts.map((contact) => (
            <div
              key={contact.id}
              className="pg-card rounded-2xl p-5 flex flex-col justify-between gap-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${
                      contact.isPrimary
                        ? 'bg-[#5be3c8]/18 text-[#5be3c8] border border-[#5be3c8]/30'
                        : 'bg-[#2a4256] text-[#ddebf0]'
                    }`}
                  >
                    {getInitials(contact.name)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate text-[15px] font-semibold text-[#eef6f8]">
                        {contact.name}
                      </h3>
                      {contact.isPrimary && (
                        <span className="rounded-full bg-[#5be3c8]/12 border border-[#5be3c8]/25 px-2 py-0.5 text-[10.5px] font-semibold text-[#5be3c8]">
                          Primary
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[12.5px] text-[#7f9aa6]">
                      {contact.relation}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-[12.5px] text-[#b9ced6] tabular-nums">
                      <Phone className="h-3.5 w-3.5 text-[#5be3c8]" />
                      {contact.phone}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditForm(contact)}
                    aria-label={`Edit ${contact.name}`}
                    className="rounded-lg p-1.5 text-[#7f9aa6] hover:bg-white/6 hover:text-[#5be3c8] transition-colors cursor-pointer"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteContact(contact.id)}
                    aria-label={`Remove ${contact.name}`}
                    className="rounded-lg p-1.5 text-[#6d8794] hover:bg-[#e55d73]/12 hover:text-[#f06d83] transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 border-t border-[#82b4c8]/10 pt-4">
                <button
                  type="button"
                  onClick={() => onStartAlert(contact)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#e55d73] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#f06d83] transition-colors cursor-pointer"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  <span>Test SOS</span>
                </button>
                <button
                  type="button"
                  onClick={() => openEditForm(contact)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#82b4c8]/20 bg-[#132533] px-3.5 py-2 text-[12.5px] font-medium text-[#d4e5ec] hover:bg-[#193042] transition-colors cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5 text-[#5be3c8]" />
                  <span>Edit</span>
                </button>
                {!contact.isPrimary && (
                  <button
                    type="button"
                    onClick={() => onSetPrimary(contact.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#82b4c8]/20 bg-[#132533] px-3.5 py-2 text-[12.5px] font-medium text-[#d4e5ec] hover:bg-[#193042] transition-colors cursor-pointer"
                  >
                    <Star className="h-3.5 w-3.5 text-[#f0b45b]" />
                    <span>Set primary</span>
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Simulated alert history */}
      <div className="pg-card rounded-2xl p-5 sm:p-6">
        <h2 className="text-[16px] font-semibold text-[#eef6f8]">
          Simulated alert log
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[#7f9aa6]">
          Recent demo SOS alerts triggered in this browser
        </p>

        {alertLogs.length === 0 ? (
          <p className="mt-4 text-[13px] text-[#6d8794]">
            No simulated alerts have been triggered yet.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[#82b4c8]/10 text-[13px]">
            {alertLogs.slice(0, 6).map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3"
              >
                <div>
                  <span className="font-medium text-[#eef6f8]">
                    {log.contactName}
                  </span>
                  <span className="ml-2 text-[#6d8794]">
                    {formatReadingDateTime(log.triggeredAt)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[#c5d7df] tabular-nums">
                    {log.bpm} BPM
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      log.outcome === 'Completed'
                        ? 'bg-[#f0b45b]/12 text-[#f0b45b]'
                        : 'bg-[#82b4c8]/12 text-[#8aa3af]'
                    }`}
                  >
                    {log.outcome}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
