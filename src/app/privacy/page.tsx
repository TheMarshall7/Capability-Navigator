import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Privacy · Youbility',
  description: 'What Youbility stores, why, who processes it and how to delete it.',
}

// Set NEXT_PUBLIC_CONTACT_EMAIL to show an address for privacy requests.
const CONTACT = process.env.NEXT_PUBLIC_CONTACT_EMAIL

const SECTIONS: { title: string; items: string[] }[] = [
  {
    title: 'What we store',
    items: [
      'Your account: your email address and sign-in details.',
      'What you give us: your CV, assessment answers, examples from your work, goals, and anything you add to your memory, stories, tracker or portfolio.',
      'What we make from it: your capability profile, personality results, career matches, plans and documents.',
      'Choices you make, such as careers you save or say are not for you, and outcomes you tell us about. These improve your matches.',
      'If you take the quick quiz without an account, your answers stay on your device. If you choose to save your results, we keep your name, email, current job if you add it, and your top careers.',
    ],
  },
  {
    title: 'Why we use it',
    items: [
      'To give you the service you asked for: matches, documents, practice and coaching.',
      'With your consent, to contact you about your profile.',
      'To improve matching, using pooled results that do not identify you.',
    ],
  },
  {
    title: 'AI and other companies that process it',
    items: [
      'Parts of your CV and answers are sent to Google’s Gemini AI to write profiles, explanations and documents. AI output can be wrong; check it before you rely on it.',
      'Your account and saved data are held with Supabase, our database provider. The site runs on our hosting provider.',
      'Emails, such as your quick results or reminders, are sent through our email provider, which receives your email address and the message.',
      'Job searches send search terms, such as a job title and location, to our job listings provider.',
    ],
  },
  {
    title: 'What others can see',
    items: [
      'Your data is private by default. A portfolio, badge, share link or endorsement request is visible to anyone who has the link, and only once you create it.',
      'We do not sell your personal data or share it with employers.',
    ],
  },
  {
    title: 'Usage statistics and your device',
    items: [
      'We count what is used (for example, a quiz started or finished) without your name, email, account or anything you typed. We keep a random number for the current browser tab, your country and broad groups such as 16-type personality. You can switch this off in Settings.',
      'Your browser stores your sign-in, theme, and, if you are not signed in, your answers.',
    ],
  },
  {
    title: 'Your choices and rights',
    items: [
      'You can edit or delete what you have added, delete your assessment, or delete your whole account in Settings.',
      'Under UK data protection law you can ask to see, correct, delete or receive a copy of your data, object to how we use it, and complain to the Information Commissioner’s Office (ico.org.uk).',
      'Details saved from the quick quiz without an account are not removed by deleting an account. Ask us and we will delete them.',
    ],
  },
]

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-[760px] px-4 py-10">
      <h1 className="font-display text-[32px] font-extrabold text-ink">Privacy</h1>
      <p className="mt-2 text-[15px] text-slate">What Youbility keeps, why, and how to remove it. Last updated December 2026.</p>
      {SECTIONS.map(s => (
        <section key={s.title} className="card mt-5 p-6">
          <h2 className="font-display text-[18px] font-bold text-ink">{s.title}</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[14.5px] leading-relaxed text-slate">
            {s.items.map(i => <li key={i}>{i}</li>)}
          </ul>
        </section>
      ))}
      <p className="mt-6 text-[14.5px] text-ink">
        {CONTACT
          ? <>Privacy questions and requests: <a href={`mailto:${CONTACT}`} className="font-semibold text-brand-600">{CONTACT}</a></>
          : 'A contact address for privacy requests will be added here before launch.'}
      </p>
      <p className="mt-3 text-[14px]"><Link href="/" className="font-semibold text-brand-600">Back to Youbility</Link></p>
    </div>
  )
}
