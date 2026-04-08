'use client';

import React, { useState } from 'react';
import { App } from 'antd';
import { useAuth } from '@/hooks/useAuth';

/* ═══ Toggle Switch ═══ */
function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!checked)} className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${checked ? 'bg-[#4461F2]' : 'bg-[#3A3A4C]'}`}>
      <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${checked ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
    </button>
  );
}

/* ═══ Password Input ═══ */
function PasswordInput({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="mb-5">
      <label className="block text-t1 text-sm font-semibold mb-2">{label}</label>
      <div className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-3)' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0110 0v4" /></svg>
        </div>
        <input type={show ? 'text' : 'password'} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="w-full h-11 bg-input border border-border-light rounded-lg pl-11 pr-11 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
        <button type="button" onClick={() => setShow(!show)} className="absolute right-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-3)' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            {show ? <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></> : <><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></>}
          </svg>
        </button>
      </div>
    </div>
  );
}

/* ═══ Dropdown Select ═══ */
function SelectField({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mb-5">
      <label className="block text-t1 text-sm font-semibold mb-2">{label}</label>
      <div className="relative">
        <button type="button" onClick={() => setOpen(!open)} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 text-sm flex items-center justify-between hover:border-t3 transition-colors">
          <span>{value}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
        </button>
        {open && (
          <div className="absolute top-full mt-1 left-0 w-full bg-card border border-border-light rounded-lg shadow-xl z-10 py-1 max-h-48 overflow-auto">
            {options.map(o => <button key={o} onClick={() => { onChange(o); setOpen(false); }} className={`w-full text-left px-4 py-2 text-sm hover:bg-card-hover ${value === o ? 'text-[#4461F2]' : 'text-t1'}`}>{o}</button>)}
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════ SETTINGS PAGE ═══════════════ */
export default function SettingsPage() {
  const { message } = App.useApp();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('account');
  const [mobileTabOpen, setMobileTabOpen] = useState(false);

  // Account
  const [name, setName] = useState(user?.name || '');
  const [email] = useState(user?.email || '');
  const [pronouns, setPronouns] = useState('He/Him');
  const [timezone, setTimezone] = useState('Asia/Dhaka(GMT+7)');
  const [dateFormat, setDateFormat] = useState('DD/MM/YY');

  // Company
  const [companyName, setCompanyName] = useState('Uistore');
  const [websiteUrl, setWebsiteUrl] = useState('Uistore.org');
  const [slogan, setSlogan] = useState('Provides medical and pharmaceutical services, focusing on patient care and quality products');
  const [companyAddress, setCompanyAddress] = useState('Sylhet, Bangladesh');
  const [companyDesc, setCompanyDesc] = useState('');

  // Notification
  const [notifPrescription, setNotifPrescription] = useState(true);
  const [notifOrders, setNotifOrders] = useState(false);
  const [notifPromos, setNotifPromos] = useState(true);
  const [notifCustomization, setNotifCustomization] = useState(true);

  // Change Password
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  // Integrations
  const [intMailchimp, setIntMailchimp] = useState(false);
  const [intHubspot, setIntHubspot] = useState(false);
  const [intAsana, setIntAsana] = useState(true);
  const [intMonday, setIntMonday] = useState(false);

  // Delete
  const [deletePw, setDeletePw] = useState('');

  const tabs = [
    { key: 'account', label: 'Account' },
    { key: 'company', label: 'Company' },
    { key: 'notification', label: 'Notification' },
    { key: 'password', label: 'Change Password' },
    { key: 'integrations', label: 'Integrations' },
    { key: 'delete', label: 'Delete Account' },
  ];

  const handleSavePassword = async () => {
    if (!currentPw || !newPw || !confirmPw) { message.error('Fill all password fields'); return; }
    if (newPw !== confirmPw) { message.error('Passwords do not match'); return; }
    if (newPw.length < 8) { message.error('Min 8 characters'); return; }
    try {
      const res = await fetch(`/api/users/${user?.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }) });
      if (!res.ok) { const d = await res.json(); message.error(d.error || 'Failed'); return; }
      message.success('Password changed'); setCurrentPw(''); setNewPw(''); setConfirmPw('');
    } catch { message.error('Something went wrong'); }
  };

  // Password strength
  const hasUpper = /[A-Z]/.test(newPw);
  const hasNumber = /\d/.test(newPw);
  const hasLength = newPw.length >= 8;
  const strengthBars = [hasUpper, hasNumber, hasLength].filter(Boolean).length;

  const activeLabel = tabs.find(t => t.key === activeTab)?.label || 'Account';

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-t1 text-2xl font-bold">Settings</h1>
        <p className="text-t2 text-sm mt-1">A pharmacy purchase refers to the act of buying medications, medical supplies,</p>
      </div>

      {/* Mobile tab selector */}
      <div className="lg:hidden mb-4">
        <button onClick={() => setMobileTabOpen(!mobileTabOpen)} className="w-full h-11 bg-card border border-border rounded-xl px-4 text-t1 text-sm font-medium flex items-center justify-center gap-2">
          Filter
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`transition-transform ${mobileTabOpen ? 'rotate-180' : ''}`}><path d="M6 9l6 6 6-6" /></svg>
        </button>
        {mobileTabOpen && (
          <div className="mt-2 bg-card border border-border rounded-xl py-2">
            {tabs.map(t => (
              <button key={t.key} onClick={() => { setActiveTab(t.key); setMobileTabOpen(false); }}
                className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${activeTab === t.key ? 'text-white bg-[#4461F2]/20 font-medium' : 'text-t2 hover:bg-card-hover'}`}>
                {t.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-6">
        {/* Desktop sidebar tabs */}
        <div className="hidden lg:block w-[220px] shrink-0 bg-card border border-border rounded-2xl p-3" style={{ boxShadow: 'var(--shadow-card)' }}>
          {tabs.map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors mb-0.5 ${activeTab === t.key ? 'text-t1 border-l-3 border-[#4461F2]' : 'text-t2 hover:bg-card-hover'}`}
              style={activeTab === t.key ? { borderLeft: '3px solid #4461F2', paddingLeft: '13px' } : {}}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 bg-card border border-border rounded-2xl p-5 sm:p-8" style={{ boxShadow: 'var(--shadow-card)' }}>

          {/* ── Account ── */}
          {activeTab === 'account' && (
            <div>
              <h2 className="text-t1 text-lg font-bold mb-6">Account Settings</h2>
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 rounded-full bg-stat flex items-center justify-center text-t3">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                </div>
                <div>
                  <p className="text-t1 text-sm font-semibold">Profile Picture</p>
                  <p className="text-t3 text-xs mb-2">400px, JPG or PNG, max 200kb</p>
                  <button className="text-t1 text-xs border border-border-light rounded-lg px-3 py-1.5 hover:bg-card-hover transition-colors">Upload Image</button>
                </div>
              </div>
              <div className="mb-5"><label className="block text-t1 text-sm font-semibold mb-2">Name</label><input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" /></div>
              <div className="mb-3"><label className="block text-t1 text-sm font-semibold mb-2">Email</label><input type="email" value={email} readOnly className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t2 text-sm" /></div>
              <button className="text-t1 text-xs border border-border-light rounded-lg px-3 py-1.5 hover:bg-card-hover transition-colors mb-6">Change Email</button>
              <SelectField label="Pronouns" value={pronouns} options={['He/Him', 'She/Her', 'They/Them', 'Other']} onChange={setPronouns} />
              <SelectField label="Timezone" value={timezone} options={['Asia/Dhaka(GMT+7)', 'Asia/Kolkata(GMT+5:30)', 'America/New_York(GMT-5)', 'Europe/London(GMT+0)', 'Asia/Tokyo(GMT+9)']} onChange={setTimezone} />
              <SelectField label="Date Format" value={dateFormat} options={['DD/MM/YY', 'MM/DD/YY', 'YYYY-MM-DD', 'DD-MM-YYYY']} onChange={setDateFormat} />
              <div className="flex justify-end"><button onClick={() => message.success('Account settings saved')} className="h-10 px-8 bg-[#4461F2] hover:bg-[#3751E0] text-white text-sm font-semibold rounded-xl transition-colors">Save</button></div>
            </div>
          )}

          {/* ── Company ── */}
          {activeTab === 'company' && (
            <div>
              <h2 className="text-t1 text-lg font-bold mb-6">Company Settings</h2>
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 rounded-xl bg-stat flex items-center justify-center text-t3">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></svg>
                </div>
                <div>
                  <p className="text-t1 text-sm font-semibold">Profile Picture</p>
                  <p className="text-t3 text-xs mb-2">400px, JPG or PNG, max 200kb</p>
                  <button className="text-t1 text-xs border border-border-light rounded-lg px-3 py-1.5 hover:bg-card-hover transition-colors">Upload Image</button>
                </div>
              </div>
              {[{ l: 'Company Name', v: companyName, s: setCompanyName }, { l: 'Website URL', v: websiteUrl, s: setWebsiteUrl }].map(f => (
                <div key={f.l} className="mb-5"><label className="block text-t1 text-sm font-semibold mb-2">{f.l}</label><input type="text" value={f.v} onChange={e => f.s(e.target.value)} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" /></div>
              ))}
              <SelectField label="Slogan/Catchphrase" value={slogan} options={[slogan, 'Your health, our priority', 'Care you can trust']} onChange={setSlogan} />
              <div className="mb-5"><label className="block text-t1 text-sm font-semibold mb-2">Address</label><input type="text" value={companyAddress} onChange={e => setCompanyAddress(e.target.value)} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" /></div>
              <div className="mb-8">
                <label className="block text-t1 text-sm font-semibold mb-2">Company Description</label>
                <div className="relative">
                  <textarea value={companyDesc} onChange={e => { if (e.target.value.length <= 250) setCompanyDesc(e.target.value); }} placeholder="Describe your company..." rows={4} className="w-full bg-input border border-border-light rounded-lg px-4 py-3 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors resize-none" />
                  <span className="absolute bottom-3 right-3 text-t3 text-xs">{companyDesc.length}/250</span>
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button className="h-10 px-6 border border-border-light rounded-xl text-t1 text-sm font-semibold hover:bg-card-hover transition-colors">Cancel</button>
                <button onClick={() => message.success('Company settings saved')} className="h-10 px-8 bg-[#4461F2] hover:bg-[#3751E0] text-white text-sm font-semibold rounded-xl transition-colors">Save</button>
              </div>
            </div>
          )}

          {/* ── Notification ── */}
          {activeTab === 'notification' && (
            <div>
              <h2 className="text-t1 text-lg font-bold mb-6">Notification Settings</h2>
              {[
                { title: 'Prescription Reminders', desc: 'Refill Reminders, Pick-up Notifications, Expiration Warnings', checked: notifPrescription, onChange: setNotifPrescription },
                { title: 'Order Updates', desc: 'Order Confirmation, Order Ready for Pick-up, Order Shipped', checked: notifOrders, onChange: setNotifOrders },
                { title: 'Promotions & Offers', desc: 'Discounts & Coupons, Special Deals on OTC Products,', checked: notifPromos, onChange: setNotifPromos },
                { title: 'Customization Options', desc: 'Turn off non-essential notifications, Set preferred contact method,', checked: notifCustomization, onChange: setNotifCustomization },
              ].map(n => (
                <div key={n.title} className="flex items-center justify-between bg-input border border-border-light rounded-xl p-4 sm:p-5 mb-4">
                  <div className="flex-1 mr-4">
                    <p className="text-t1 text-sm font-semibold">{n.title}</p>
                    <p className="text-t3 text-xs mt-1">{n.desc}</p>
                  </div>
                  <Toggle checked={n.checked} onChange={n.onChange} />
                </div>
              ))}
              <div className="flex justify-end mt-4"><button onClick={() => message.success('Notification settings saved')} className="h-10 px-8 bg-[#4461F2] hover:bg-[#3751E0] text-white text-sm font-semibold rounded-xl transition-colors">Save</button></div>
            </div>
          )}

          {/* ── Change Password ── */}
          {activeTab === 'password' && (
            <div>
              <h2 className="text-t1 text-lg font-bold mb-6">Change Password</h2>
              <PasswordInput label="Current Password" value={currentPw} onChange={setCurrentPw} />
              <PasswordInput label="New Password" value={newPw} onChange={setNewPw} />
              <PasswordInput label="Confirm New Password" value={confirmPw} onChange={setConfirmPw} />
              {/* Strength bar */}
              <div className="flex gap-1.5 mb-3">
                {[0, 1, 2].map(i => (
                  <div key={i} className={`flex-1 h-1 rounded-full ${i < strengthBars ? (strengthBars === 1 ? 'bg-red-500' : strengthBars === 2 ? 'bg-orange-500' : 'bg-emerald-500') : 'bg-border'}`} />
                ))}
              </div>
              <p className="text-t3 text-xs mb-2">{strengthBars <= 1 ? 'Weak' : strengthBars === 2 ? 'Medium' : 'Strong'} password. Must contain at least;</p>
              <div className="space-y-1.5 mb-8">
                {[{ ok: hasUpper, text: 'At least 1 uppercase' }, { ok: hasNumber, text: 'At least 1 number' }, { ok: hasLength, text: 'At least 8 characters' }].map(r => (
                  <div key={r.text} className="flex items-center gap-2 text-xs">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center ${r.ok ? 'bg-emerald-500' : 'bg-red-500'}`}>
                      {r.ok ? <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><polyline points="20 6 9 17 4 12" /></svg> : <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="M18 6L6 18M6 6l12 12" /></svg>}
                    </div>
                    <span className="text-t2">{r.text}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-3">
                <button className="h-10 px-6 border border-border-light rounded-xl text-t1 text-sm font-semibold hover:bg-card-hover transition-colors">Cancel</button>
                <button onClick={handleSavePassword} className="h-10 px-8 bg-[#4461F2] hover:bg-[#3751E0] text-white text-sm font-semibold rounded-xl transition-colors">Save</button>
              </div>
            </div>
          )}

          {/* ── Integrations ── */}
          {activeTab === 'integrations' && (
            <div>
              <h2 className="text-t1 text-lg font-bold mb-6">Integrations Settings</h2>
              {[
                { name: 'Mailchimp', desc: 'Mailchimp is an all-in-one marketing platform that helps businesses manage and automate.', icon: '✉️', color: '#FFD700', checked: intMailchimp, onChange: setIntMailchimp },
                { name: 'HubSpot', desc: 'HubSpot is a leading customer relationship management', icon: '🔶', color: '#FF7A59', checked: intHubspot, onChange: setIntHubspot },
                { name: 'Asana', desc: 'Asana is a cloud-based project management and work organization platform.', icon: '🔴', color: '#F06A6A', checked: intAsana, onChange: setIntAsana },
                { name: 'Monday.com', desc: 'Monday.com is a cloud-based work operating system (Work OS) that helps teams plan,', icon: '📊', color: '#FFCB00', checked: intMonday, onChange: setIntMonday },
              ].map(i => (
                <div key={i.name} className="flex items-center gap-4 bg-input border border-border-light rounded-xl p-4 sm:p-5 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-stat flex items-center justify-center text-lg shrink-0">{i.icon}</div>
                  <div className="flex-1 mr-2">
                    <p className="text-t1 text-sm font-semibold">{i.name}</p>
                    <p className="text-t3 text-xs mt-0.5">{i.desc}</p>
                  </div>
                  <Toggle checked={i.checked} onChange={i.onChange} />
                </div>
              ))}
              <button className="w-full h-11 border border-border-light border-dashed rounded-xl text-t2 text-sm hover:bg-card-hover transition-colors flex items-center justify-center gap-2 mt-2">
                <span>+</span> Add Integrations
              </button>
            </div>
          )}

          {/* ── Delete Account ── */}
          {activeTab === 'delete' && (
            <div>
              <h2 className="text-t1 text-lg font-bold mb-6">Delete Account</h2>
              <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl px-4 py-3 flex items-center gap-3 mb-6">
                <div className="w-5 h-5 rounded-full bg-orange-500 flex items-center justify-center shrink-0">
                  <span className="text-white text-xs font-bold">!</span>
                </div>
                <p className="text-orange-400 text-sm">This action cannot be undone.</p>
              </div>
              <p className="text-t2 text-sm mb-4">All of your data, including your profile, posts, and personal information, will be permanently removed.</p>
              <p className="text-t2 text-sm mb-6">By entering your password, you confirm that you understand and accept the consequences of deleting your account.</p>
              <PasswordInput label="Confirm Deletion" value={deletePw} onChange={setDeletePw} />
              <p className="text-t3 text-xs flex items-center gap-1.5 mb-8">
                <span className="w-3 h-3 rounded-full bg-orange-500/50 flex items-center justify-center text-[8px] text-orange-300">i</span>
                provide your password to proceed with account deletion.
              </p>
              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3">
                <button className="h-10 px-6 border border-border-light rounded-xl text-t1 text-sm font-semibold hover:bg-card-hover transition-colors">Cancel</button>
                <button onClick={() => { if (!deletePw) { message.error('Enter password'); return; } message.warning('Account deletion is disabled in demo'); }} className="h-10 px-6 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded-xl transition-colors">Delete Account</button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
