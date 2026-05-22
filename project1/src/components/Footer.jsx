import React from 'react'
import { Github, Twitter, Linkedin, Mail } from 'lucide-react'

const links = [
  { label: 'Electrician', href: '#' },
  { label: 'Plumber', href: '#' },
  { label: 'Mechanic', href: '#' },
  { label: 'Tutor', href: '#' }
]

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-16 text-slate-700">
      <div className="container mx-auto grid gap-12 lg:grid-cols-[1.5fr_1fr_1fr]">
        <div className="space-y-4">
          <div className="text-2xl font-bold text-slate-900">WorkNear</div>
          <p className="max-w-md text-sm text-slate-500">
            Premium hyperlocal service marketplace connecting customers with verified professionals in minutes.
          </p>
          <div className="flex items-center gap-3 text-slate-600">
            <a href="#" className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-brand-50">
              <Github size={18} />
            </a>
            <a href="#" className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-brand-50">
              <Twitter size={18} />
            </a>
            <a href="#" className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-brand-50">
              <Linkedin size={18} />
            </a>
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Services</h3>
          <ul className="space-y-3 text-sm">
            {links.map((link) => (
              <li key={link.label}>
                <a href={link.href} className="text-slate-600 transition hover:text-brand-600">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Contact</h3>
          <p className="text-sm text-slate-600">support@worknear.com</p>
          <p className="mt-2 text-sm text-slate-600">+91 12345 67890</p>
          <p className="mt-2 text-sm text-slate-600">Mumbai, India</p>
        </div>
      </div>
      <div className="mt-12 border-t border-slate-200 pt-6 text-center text-sm text-slate-500">
        © 2026 WorkNear. Designed for premium local services.
      </div>
    </footer>
  )
}
