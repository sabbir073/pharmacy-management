'use client';

import React, { useState, useEffect } from 'react';

const testimonials = [
  {
    quote: 'with Phermo, your support process can be a enjoyable as your Pharmacy product. When it\'s this easy, Customers keep coming back.',
    name: 'Tahsan Khan',
    role: 'Phermo Customer',
    company: 'Phermo, Pharmacy Shop',
  },
  {
    quote: 'Managing inventory has never been this simple. Phermo helps us track everything in real-time and never run out of stock.',
    name: 'Sarah Ahmed',
    role: 'Pharmacy Manager',
    company: 'MedCare Pharmacy',
  },
  {
    quote: 'The reporting features saved us hours every week. Now we can focus on what matters — serving our customers better.',
    name: 'David Chen',
    role: 'Store Owner',
    company: 'HealthPlus Pharmacy',
  },
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const goNext = () => setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  const goPrev = () => setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);

  const t = testimonials[currentTestimonial];

  return (
    <div className="min-h-screen flex bg-[#0C0C1D]">
      {/* Left side - Auth form */}
      <div className="flex-1 flex flex-col min-h-screen px-6 sm:px-12 lg:px-20 py-8">
        {/* Logo */}
        <div className="flex items-center gap-2.5 mb-auto">
          <div className="w-9 h-9 bg-[#4461F2] rounded-lg flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 17L12 22L22 17" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 12L12 17L22 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="text-white font-semibold text-lg">Phermo</span>
        </div>

        {/* Form content centered */}
        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-[420px]">
            {children}
          </div>
        </div>

        {/* Spacer for bottom */}
        <div className="mb-auto" />
      </div>

      {/* Right side - Image with testimonial (hidden on mobile) */}
      <div className="hidden lg:block lg:w-[55%] relative overflow-hidden m-4 rounded-2xl">
        {/* Background image */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1585435557343-3b092031a831?q=80&w=1920&auto=format&fit=crop)',
          }}
        />
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/10" />

        {/* Decorative glass squares */}
        <div className="absolute top-16 left-16 w-24 h-24 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10" />
        <div className="absolute top-56 left-48 w-20 h-20 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10" />
        <div className="absolute top-40 right-32 w-28 h-28 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10" />
        <div className="absolute top-20 right-12 w-16 h-16 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10" />

        {/* Testimonial card at bottom */}
        <div className="absolute bottom-8 left-8 right-8">
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-8 border border-white/10">
            <p className="text-white text-lg font-medium leading-relaxed mb-6">
              &ldquo;{t.quote}&rdquo;
            </p>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-semibold text-base">{t.name}</p>
                <p className="text-white/70 text-sm">{t.role}</p>
                <p className="text-white/50 text-sm">{t.company}</p>
              </div>
              <div className="flex items-center gap-3">
                {/* Star rating */}
                <div className="flex gap-0.5 mr-4">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} width="18" height="18" viewBox="0 0 24 24" fill="#FBBF24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
                    </svg>
                  ))}
                </div>
                {/* Nav arrows */}
                <button
                  onClick={goPrev}
                  className="w-10 h-10 rounded-full border border-white/30 flex items-center justify-center text-white hover:bg-white/10 transition-colors"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M15 18L9 12L15 6" />
                  </svg>
                </button>
                <button
                  onClick={goNext}
                  className="w-10 h-10 rounded-full border border-white/30 flex items-center justify-center text-white hover:bg-white/10 transition-colors"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 18L15 12L9 6" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
