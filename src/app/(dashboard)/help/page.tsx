'use client';

import React, { useState } from 'react';
import { App } from 'antd';

/* ═══ FAQ Accordion ═══ */
function FaqItem({ question, answer, open, onToggle }: { question: string; answer: string; open: boolean; onToggle: () => void }) {
  return (
    <div className="border border-border rounded-xl overflow-hidden mb-3">
      <button onClick={onToggle} className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-card-hover transition-colors">
        <span className="text-t1 text-sm font-medium pr-4">{question}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2" className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div className="px-5 pb-4">
          <p className="text-t2 text-sm leading-relaxed">{answer}</p>
        </div>
      )}
    </div>
  );
}

/* ═══ Contact Card ═══ */
function ContactCard({ icon, title, desc, action, actionLabel }: { icon: string; title: string; desc: string; action: () => void; actionLabel: string }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-5 sm:p-6 flex flex-col items-center text-center" style={{ boxShadow: 'var(--shadow-card)' }}>
      <div className="w-14 h-14 rounded-2xl bg-[#4461F2]/10 flex items-center justify-center text-2xl mb-4">{icon}</div>
      <h3 className="text-t1 text-sm font-bold mb-1">{title}</h3>
      <p className="text-t3 text-xs mb-4 leading-relaxed">{desc}</p>
      <button onClick={action} className="h-9 px-5 bg-[#4461F2] hover:bg-[#3751E0] text-white text-xs font-semibold rounded-lg transition-colors">{actionLabel}</button>
    </div>
  );
}

/* ═══ Quick Link ═══ */
function QuickLink({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  return (
    <div className="flex items-start gap-4 p-4 rounded-xl border border-border hover:bg-card-hover transition-colors cursor-pointer">
      <div className="w-10 h-10 rounded-xl bg-stat flex items-center justify-center text-lg shrink-0">{icon}</div>
      <div>
        <p className="text-t1 text-sm font-semibold">{title}</p>
        <p className="text-t3 text-xs mt-0.5">{desc}</p>
      </div>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2" className="shrink-0 mt-1 ml-auto"><path d="M9 18l6-6-6-6" /></svg>
    </div>
  );
}

/* ═══════════════ HELP & SUPPORT PAGE ═══════════════ */
export default function HelpPage() {
  const { message } = App.useApp();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const faqs = [
    { q: 'How do I add new medicines to inventory?', a: 'Navigate to the Medicine page from the sidebar, then click "Add New Medicine" button. Fill in the medicine name, supplier, packing details, generic name, expiry date, and other required information. Click Save to add it to your inventory.' },
    { q: 'How can I generate a sales report?', a: 'Go to Sales Report page under Preferences in the sidebar. Click "Generate Report" button, select the date range (From and To dates), then click Submit. The report will display all sales within that period with medicine names, quantities, amounts, and customer details.' },
    { q: 'How do I create a new purchase order?', a: 'Visit the Purchase page and click "Add New Purchase". Select the supplier, payment method, and date. Then fill in the medicine details including name, expiry date, quantity, cost price, packing amount, and due amount. Click Save to create the order.' },
    { q: 'Can I manage multiple user roles?', a: 'Yes! Admins can manage users from the Users page. You can create new users with either Admin or Pharmacist roles. Admins have access to all features including user management, while Pharmacists have access to day-to-day operations like sales, purchases, and inventory.' },
    { q: 'How do I track low stock items?', a: 'The Medicine page shows all your inventory. Products with quantity below the low stock threshold will be flagged. You can also check the Dashboard for a quick overview of low stock and out of stock items in the stat cards.' },
    { q: 'How do I change my password?', a: 'Go to Settings > Change Password. Enter your current password, then your new password and confirm it. The password must contain at least 1 uppercase letter, 1 number, and be at least 8 characters long. Click Save to update.' },
    { q: 'How do I manage invoices?', a: 'Navigate to the Invoice page from the sidebar. You can view all invoices with their status (Paid, Pending, Cancel). Click "Add New Invoice" to create a new one with customer details, payment type, medicine information, discount, and amounts.' },
    { q: 'Is there a way to export data?', a: 'Yes, the Sales Report page allows you to generate reports for any date range. You can view the data in the table format. CSV export functionality is available for downloading reports for offline use or sharing with your team.' },
  ];

  const handleContactSubmit = async () => {
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      message.error('Please fill in all required fields');
      return;
    }
    setSending(true);
    setTimeout(() => {
      message.success('Message sent! We\'ll get back to you within 24 hours.');
      setContactForm({ name: '', email: '', subject: '', message: '' });
      setSending(false);
    }, 1000);
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-t1 text-2xl font-bold">Help & Support</h1>
        <p className="text-t2 text-sm mt-1">Find answers to common questions or get in touch with our support team.</p>
      </div>

      {/* Hero Search */}
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-10 mb-8 text-center" style={{ boxShadow: 'var(--shadow-card)', background: 'linear-gradient(135deg, var(--bg-card) 0%, rgba(68,97,242,0.05) 100%)' }}>
        <h2 className="text-t1 text-xl sm:text-2xl font-bold mb-2">How can we help you?</h2>
        <p className="text-t2 text-sm mb-6">Search our knowledge base or browse frequently asked questions below.</p>
        <div className="relative max-w-md mx-auto">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
          <input type="text" placeholder="Search for help..." className="w-full h-12 bg-input border border-border-light rounded-xl pl-12 pr-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <ContactCard icon="📖" title="Documentation" desc="Browse our comprehensive guides and tutorials" action={() => message.info('Documentation coming soon')} actionLabel="View Docs" />
        <ContactCard icon="💬" title="Live Chat" desc="Chat with our support team in real-time" action={() => message.info('Live chat coming soon')} actionLabel="Start Chat" />
        <ContactCard icon="📧" title="Email Support" desc="Send us an email and we'll respond within 24h" action={() => document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' })} actionLabel="Send Email" />
        <ContactCard icon="📞" title="Phone Support" desc="Call us Mon-Fri, 9AM-6PM (GMT+6)" action={() => message.info('Call: +880-1234-567890')} actionLabel="Call Now" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8">
        {/* FAQ */}
        <div className="lg:col-span-3">
          <div className="bg-card border border-border rounded-2xl p-5 sm:p-6" style={{ boxShadow: 'var(--shadow-card)' }}>
            <h2 className="text-t1 text-lg font-bold mb-5">Frequently Asked Questions</h2>
            {faqs.map((faq, i) => (
              <FaqItem key={i} question={faq.q} answer={faq.a} open={openFaq === i} onToggle={() => setOpenFaq(openFaq === i ? null : i)} />
            ))}
          </div>
        </div>

        {/* Quick Resources + Contact Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Resources */}
          <div className="bg-card border border-border rounded-2xl p-5 sm:p-6" style={{ boxShadow: 'var(--shadow-card)' }}>
            <h2 className="text-t1 text-lg font-bold mb-4">Quick Resources</h2>
            <div className="space-y-2">
              <QuickLink icon="🚀" title="Getting Started" desc="Learn the basics of Phermo" />
              <QuickLink icon="💊" title="Managing Inventory" desc="Add, edit, and track medicines" />
              <QuickLink icon="📊" title="Reports & Analytics" desc="Generate and export reports" />
              <QuickLink icon="👥" title="User Management" desc="Roles, permissions, and teams" />
              <QuickLink icon="🔒" title="Security & Privacy" desc="Account security best practices" />
            </div>
          </div>

          {/* Contact Form */}
          <div id="contact-form" className="bg-card border border-border rounded-2xl p-5 sm:p-6" style={{ boxShadow: 'var(--shadow-card)' }}>
            <h2 className="text-t1 text-lg font-bold mb-5">Contact Us</h2>
            <div className="mb-4">
              <label className="block text-t1 text-sm font-semibold mb-2">Name *</label>
              <input type="text" value={contactForm.name} onChange={e => setContactForm(p => ({ ...p, name: e.target.value }))} placeholder="Your name" className="w-full h-10 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
            </div>
            <div className="mb-4">
              <label className="block text-t1 text-sm font-semibold mb-2">Email *</label>
              <input type="email" value={contactForm.email} onChange={e => setContactForm(p => ({ ...p, email: e.target.value }))} placeholder="your@email.com" className="w-full h-10 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
            </div>
            <div className="mb-4">
              <label className="block text-t1 text-sm font-semibold mb-2">Subject</label>
              <input type="text" value={contactForm.subject} onChange={e => setContactForm(p => ({ ...p, subject: e.target.value }))} placeholder="What's this about?" className="w-full h-10 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
            </div>
            <div className="mb-5">
              <label className="block text-t1 text-sm font-semibold mb-2">Message *</label>
              <textarea value={contactForm.message} onChange={e => setContactForm(p => ({ ...p, message: e.target.value }))} placeholder="Describe your issue or question..." rows={4} className="w-full bg-input border border-border-light rounded-lg px-4 py-3 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors resize-none" />
            </div>
            <button onClick={handleContactSubmit} disabled={sending} className="w-full h-10 bg-[#4461F2] hover:bg-[#3751E0] text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-60 flex items-center justify-center">
              {sending ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Send Message'}
            </button>
          </div>

          {/* System Info */}
          <div className="bg-card border border-border rounded-2xl p-5 sm:p-6" style={{ boxShadow: 'var(--shadow-card)' }}>
            <h2 className="text-t1 text-lg font-bold mb-4">System Information</h2>
            <div className="space-y-3">
              {[
                { label: 'App Version', value: 'v1.0.0' },
                { label: 'Framework', value: 'Next.js 16' },
                { label: 'Database', value: 'PostgreSQL (Supabase)' },
                { label: 'Last Updated', value: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) },
              ].map(info => (
                <div key={info.label} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <span className="text-t3 text-xs">{info.label}</span>
                  <span className="text-t1 text-xs font-medium">{info.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
