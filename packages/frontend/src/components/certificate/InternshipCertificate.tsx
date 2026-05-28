'use client';

import { Certificate } from '../../types/certificate';
import QRCode from 'react-qr-code';
import { ShieldCheck, Phone, MapPin, Mail, Globe, User, Calendar, Clock, Building2, Star } from 'lucide-react';

interface Props {
  data: Certificate;
}

export default function InternshipCertificate({ data }: Props) {
  return (
    <div
      id="certificate"
      className="relative bg-white text-black overflow-hidden"
      style={{
        width: '1123px',
        height: '794px',
        fontFamily: 'Georgia, serif',
        border: '14px solid #1a4d3a',
        outline: '3px solid #c9a84c',
        outlineOffset: '-22px',
        boxSizing: 'border-box',
      }}
    >
      {/* ── Gold corner SVG flourishes ── */}
      {/* Top-left */}
      <svg className="absolute top-0 left-0" width="110" height="110" viewBox="0 0 110 110" fill="none">
        <path d="M0 0 L110 0 L0 110 Z" fill="#1a4d3a" opacity="0.08" />
        <path d="M2 2 L2 60 Q2 2 60 2 Z" stroke="#c9a84c" strokeWidth="1.5" fill="none" />
        <path d="M8 8 L8 50 Q8 8 50 8 Z" stroke="#c9a84c" strokeWidth="0.8" fill="none" opacity="0.6" />
        <circle cx="6" cy="6" r="3" fill="#c9a84c" />
      </svg>
      {/* Top-right */}
      <svg className="absolute top-0 right-0" width="110" height="110" viewBox="0 0 110 110" fill="none">
        <path d="M110 0 L0 0 L110 110 Z" fill="#1a4d3a" opacity="0.08" />
        <path d="M108 2 L108 60 Q108 2 50 2 Z" stroke="#c9a84c" strokeWidth="1.5" fill="none" />
        <path d="M102 8 L102 50 Q102 8 60 8 Z" stroke="#c9a84c" strokeWidth="0.8" fill="none" opacity="0.6" />
        <circle cx="104" cy="6" r="3" fill="#c9a84c" />
      </svg>
      {/* Bottom-left */}
      <svg className="absolute bottom-0 left-0" width="110" height="110" viewBox="0 0 110 110" fill="none">
        <path d="M0 110 L110 110 L0 0 Z" fill="#1a4d3a" opacity="0.08" />
        <path d="M2 108 L2 50 Q2 108 60 108 Z" stroke="#c9a84c" strokeWidth="1.5" fill="none" />
        <path d="M8 102 L8 60 Q8 102 50 102 Z" stroke="#c9a84c" strokeWidth="0.8" fill="none" opacity="0.6" />
        <circle cx="6" cy="104" r="3" fill="#c9a84c" />
      </svg>
      {/* Bottom-right */}
      <svg className="absolute bottom-0 right-0" width="110" height="110" viewBox="0 0 110 110" fill="none">
        <path d="M110 110 L0 110 L110 0 Z" fill="#1a4d3a" opacity="0.08" />
        <path d="M108 108 L108 50 Q108 108 50 108 Z" stroke="#c9a84c" strokeWidth="1.5" fill="none" />
        <path d="M102 102 L102 60 Q102 102 60 102 Z" stroke="#c9a84c" strokeWidth="0.8" fill="none" opacity="0.6" />
        <circle cx="104" cy="104" r="3" fill="#c9a84c" />
      </svg>

      {/* ── Faint watermark logo in center ── */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        style={{ opacity: 0.04 }}
      >
        <img src="/images/logo.png" alt="" style={{ width: '340px' }} />
      </div>

      {/* ── MAIN CONTENT ── */}
      <div className="relative z-10 flex flex-col h-full">

        {/* TOP SECTION */}
        <div className="flex items-start justify-between px-10 pt-7">
          {/* Left spacer - mirrors cert-id */}
          <div style={{ width: '170px' }} />

          {/* Center: Logo + Title block */}
          <div className="flex flex-col items-center" style={{ flex: 1 }}>
            <img src="/images/logo.png" alt="LakhilRaj Welfare Foundation" style={{ height: '72px', objectFit: 'contain' }} />

            {/* Gold decorative line under logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px', marginBottom: '6px' }}>
              <div style={{ width: '60px', height: '1px', background: '#c9a84c' }} />
              <div style={{ width: '5px', height: '5px', background: '#c9a84c', transform: 'rotate(45deg)' }} />
              <div style={{ width: '60px', height: '1px', background: '#c9a84c' }} />
            </div>

            <h1
              style={{
                fontFamily: '"Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif',
                fontSize: '28px',
                fontWeight: '900',
                color: '#1a4d3a',
                letterSpacing: '3px',
                textAlign: 'center',
                textTransform: 'uppercase',
                lineHeight: 1.1,
                margin: 0,
              }}
            >
              INTERNSHIP COMPLETION CERTIFICATE
            </h1>

            {/* Decorative swash below title */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '5px' }}>
              <div style={{ width: '45px', height: '1px', background: '#c9a84c', opacity: 0.8 }} />
              <span style={{ color: '#c9a84c', fontSize: '14px' }}>✦</span>
              <div style={{ width: '45px', height: '1px', background: '#c9a84c', opacity: 0.8 }} />
            </div>
          </div>

          {/* Right: Certificate ID */}
          <div style={{ width: '170px', textAlign: 'right', paddingTop: '4px' }}>
            <p style={{ fontSize: '9px', color: '#888', textTransform: 'uppercase', letterSpacing: '1.5px', margin: 0, fontFamily: 'Arial, sans-serif' }}>Certificate ID</p>
            <p style={{ fontSize: '15px', fontWeight: '800', color: '#1a4d3a', margin: '2px 0 0', fontFamily: 'Arial, sans-serif' }}>{data.certificateId}</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '4px', marginTop: '4px' }}>
              <span style={{ color: '#c9a84c', fontSize: '10px' }}>★</span>
              <span style={{ color: '#c9a84c', fontSize: '10px' }}>★</span>
            </div>
          </div>
        </div>

        {/* ── "THIS CERTIFICATE IS PROUDLY PRESENTED TO" ── */}
        <div className="text-center mt-2">
          <p style={{ fontSize: '10px', color: '#888', letterSpacing: '4px', textTransform: 'uppercase', fontFamily: 'Arial, sans-serif', margin: 0 }}>
            THIS CERTIFICATE IS PROUDLY PRESENTED TO
          </p>
        </div>

        {/* ── INTERN NAME ── */}
        <div className="text-center" style={{ marginTop: '2px', position: 'relative', flexShrink: 0 }}>
          {/* faint watermark name */}
          <div style={{
            position: 'absolute', left: 0, right: 0, top: '-8px',
            textAlign: 'center', pointerEvents: 'none',
            fontSize: '80px',
            fontStyle: 'italic',
            color: '#c9a84c',
            opacity: 0.05,
            fontFamily: '"Palatino Linotype", Georgia, serif',
            lineHeight: 1,
          }}>
            {data.fullName}
          </div>
          <h2 style={{
            fontFamily: '"Dancing Script", "Palatino Linotype", Georgia, cursive, serif',
            fontSize: '46px',
            fontWeight: '700',
            color: '#1a4d3a',
            fontStyle: 'italic',
            margin: 0,
            lineHeight: 1.05,
            paddingBottom: '12px',
          }}>
            {data.fullName}
          </h2>
          {/* Gold underline */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', marginTop: '10px' }}>
            <div style={{ height: '1.5px', width: '80px', background: 'linear-gradient(to right, transparent, #c9a84c)' }} />
            <div style={{ height: '2px', width: '200px', background: '#c9a84c' }} />
            <div style={{ height: '1.5px', width: '80px', background: 'linear-gradient(to left, transparent, #c9a84c)' }} />
          </div>
        </div>

        {/* ── THREE-COLUMN MIDDLE SECTION ── */}
        <div style={{ display: 'flex', gap: '12px', padding: '4px 24px 0px', marginTop: '2px', alignItems: 'flex-start', flexShrink: 0 }}>

          {/* LEFT: Detail cards */}
          <div style={{
            width: '200px',
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            border: '1px solid #e8e8e8',
            borderRadius: '8px',
            padding: '28px 12px',
            background: 'linear-gradient(135deg, #fafafa 0%, #f5f5f0 100%)',
            boxSizing: 'border-box',
          }}>
            {[
              { label: 'ROLE', value: data.role, icon: <User size={14} color="#1a4d3a" /> },
              { label: 'INTERNSHIP PERIOD', value: data.internshipPeriod, icon: <Calendar size={14} color="#1a4d3a" /> },
              { label: 'DURATION', value: data.duration, icon: <Clock size={14} color="#1a4d3a" /> },
              { label: 'DEPARTMENT', value: data.department, icon: <Building2 size={14} color="#1a4d3a" /> },
              { label: 'CONDUCT', value: data.conduct, icon: <Star size={14} color="#1a4d3a" /> },
            ].map(({ label, value, icon }) => (
              <div key={label} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                <div style={{
                  width: '28px', height: '28px', minWidth: '28px', minHeight: '28px', borderRadius: '50%',
                  border: '1.5px solid #1a4d3a',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, background: 'white',
                }}>
                  {icon}
                </div>
                <div>
                  <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '7.5px', fontWeight: '800', color: '#1a4d3a', letterSpacing: '1px', textTransform: 'uppercase', margin: 0 }}>{label}</p>
                  <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '10px', color: '#333', margin: '1px 0 0', lineHeight: 1.2 }}>{value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* CENTER: Body text */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center', padding: '0 8px' }}>
            <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '12px', color: '#444', lineHeight: 1.55, margin: 0 }}>
              for successfully completing {data.program ? `the ${data.program} program as a` : 'his internship as a'}
            </p>
            <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '13.5px', fontWeight: '800', color: '#1a4d3a', margin: '3px 0' }}>
              {data.role}
            </p>
            <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '12px', fontWeight: '700', color: '#1a4d3a', margin: 0 }}>
              at Lakhil Raj Welfare Foundation.
            </p>
            {data.internshipPeriod && (
              <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '11.5px', color: '#555', margin: '4px 0 0' }}>
                His internship period was from <strong style={{ color: '#1a4d3a' }}>{data.internshipPeriod}</strong>.
              </p>
            )}

            <div style={{ width: '60px', height: '1px', background: '#c9a84c', margin: '5px auto' }} />

            <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '10.5px', color: '#555', lineHeight: 1.6, margin: 0 }}>
              {data.contributions ||
                `During the tenure of the internship, ${data.fullName} demonstrated commendable skills, enthusiasm, and dedication in assisting with tasks, contributing to project implementation, and supporting the team diligently and professionally.`}
            </p>

            <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '10px', color: '#555', lineHeight: 1.55, margin: '6px 0 0' }}>
              We appreciate {data.fullName.split(' ')[0]}'s contributions and wish {/* pronoun */}
              the very best in future endeavors. We are confident that the practical experience gained during this internship will serve as a strong foundation for the professional career.
            </p>
          </div>

          {/* RIGHT: QR verification */}
          <div style={{
            width: '195px',
            flexShrink: 0,
            border: '2px solid #1a4d3a',
            borderRadius: '8px',
            padding: '8px 10px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            background: 'white',
            boxSizing: 'border-box',
          }}>
            <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '10px', fontWeight: '800', color: '#1a4d3a', letterSpacing: '1px', textTransform: 'uppercase', margin: 0 }}>VERIFY THIS CERTIFICATE</p>
            <div style={{ width: '40px', height: '1px', background: '#c9a84c', margin: '3px 0' }} />
            <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '8.5px', color: '#666', lineHeight: 1.4, margin: 0 }}>
              Scan the QR code or visit the link below to verify the authenticity of this certificate.
            </p>
            <div style={{ background: 'white', padding: '5px', border: '1px solid #e8e8e8', borderRadius: '6px', margin: '5px 0' }}>
              <QRCode value={data.verificationUrl} size={95} level="Q" />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#1a4d3a', marginBottom: '4px' }}>
              <ShieldCheck size={13} />
              <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '9px', fontWeight: '800', color: '#1a4d3a', letterSpacing: '1px', margin: 0 }}>VERIFIED &amp; SECURED</p>
            </div>
            <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '7px', color: '#888', margin: 0 }}>Verification Link</p>
            <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '7px', color: '#1a4d3a', wordBreak: 'break-all', margin: '2px 0' }}>{data.verificationUrl}</p>
            <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '7px', color: '#999', marginTop: '3px', lineHeight: 1.4 }}>This certificate is digitally verifiable and tamper-proof.</p>
          </div>
        </div>

        {/* ── SIGNATURES ROW ── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', padding: '4px 48px 8px', marginTop: 'auto', flexShrink: 0 }}>
          {/* Signature Left */}
          <div style={{ textAlign: 'center', minWidth: '200px' }}>
            <img 
              src="/images/signatures/naresh_gaur.png" 
              alt="Naresh Gaur" 
              style={{ display: 'block', margin: '0 auto 6px', height: 65, objectFit: 'contain' }} 
            />
            <div style={{ borderTop: '1.5px solid #999', margin: '3px 0', width: '180px', display: 'inline-block' }} />
            <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '11px', fontWeight: '700', color: '#222', textTransform: 'uppercase', letterSpacing: '0.5px', margin: '2px 0 0' }}>Naresh Gaur</p>
            <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '9.5px', color: '#555', margin: '1px 0 0' }}>Founder</p>
            <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '9.5px', color: '#555', margin: '1px 0 0' }}>Lakhil Raj Welfare Foundation</p>
          </div>

          {/* Center Seal */}
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{
              width: '110px', height: '110px', borderRadius: '50%',
              border: '3px solid #c9a84c',
              background: 'white',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              overflow: 'hidden',
              boxShadow: '0 2px 12px rgba(201,168,76,0.25)',
              flexShrink: 0,
            }}>
              <img src="/images/logo.png" alt="Seal" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
            </div>
          </div>

          {/* Signature Right */}
          {/* Signature Right */}
          <div style={{ textAlign: 'center', minWidth: '200px' }}>
            <img 
              src={data.techSignature || (data.techSignatory?.toLowerCase().includes('ayush') ? '/images/signatures/ayush_kumar_tiwari.png' : '/images/signatures/meghram_meena.png')} 
              alt={data.techSignatory || 'Meghram Meena'} 
              style={{ display: 'block', margin: '0 auto 6px', height: 65, objectFit: 'contain' }} 
            />
            <div style={{ borderTop: '1.5px solid #999', margin: '3px 0', width: '180px', display: 'inline-block' }} />
            <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '11px', fontWeight: '700', color: '#222', textTransform: 'uppercase', letterSpacing: '0.5px', margin: '2px 0 0' }}>{data.techSignatory || 'Meghram Meena'}</p>
            <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '9.5px', color: '#555', margin: '1px 0 0' }}>Tech &amp; Strategy</p>
            <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '9.5px', color: '#555', margin: '1px 0 0' }}>Lakhil Raj Welfare Foundation</p>
          </div>
        </div>

        {/* ── DARK FOOTER BAR ── */}
        <div style={{
          background: '#1a4d3a',
          padding: '7px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#d1fae5' }}>
            <Phone size={11} color="#c9a84c" />
            <span style={{ fontFamily: 'Arial, sans-serif', fontSize: '10px' }}>+91 95865 37038</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#d1fae5' }}>
            <MapPin size={11} color="#c9a84c" />
            <span style={{ fontFamily: 'Arial, sans-serif', fontSize: '10px' }}>H. No 448, Hansa Mohalla, Deeg – 43, Fatehpur, Pundri, Haryana</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#d1fae5' }}>
            <Mail size={11} color="#c9a84c" />
            <span style={{ fontFamily: 'Arial, sans-serif', fontSize: '10px' }}>info@lakhilrajwelfarefoundation.com</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#d1fae5' }}>
            <Globe size={11} color="#c9a84c" />
            <span style={{ fontFamily: 'Arial, sans-serif', fontSize: '10px' }}>www.lakhilrajwelfarefoundation.com</span>
          </div>
        </div>
      </div>
    </div>
  );
}
