/*
  Contact. Intro, invitation and "Connect with me." approved by Robert on 2026-12-18
  (docs/portfolio-2/approved-copy.md): use them as written. The form words are interface labels.
  Links are the ones already public on the live site.
*/
export const CONTACT_EMAIL = 'rbicknell0723@gmail.com';

export const contact = {
  intro: 'I value opportunities to collaborate, exchange ideas, and solve challenging problems.',
  invitation:
    "Whether you'd like to discuss a development opportunity, a potential project, or something you've seen in my work, I'd enjoy hearing from you.",
  linksTitle: 'Connect with me.',
  links: [
    { label: 'Email', text: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}`, newTab: false },
    { label: 'GitHub', text: 'RBicknell0523', href: 'https://github.com/RBicknell0523', newTab: true },
    { label: 'LinkedIn', text: 'Robert Bicknell', href: 'https://www.linkedin.com/in/robert-bicknell-81b04440b/', newTab: true },
  ],
  form: {
    title: 'Send a message',
    note: 'All fields are required.',
    name: 'Your name',
    email: 'Your email',
    message: 'Message',
    /** Only seen if the page's styles fail to load. */
    trap: 'Leave this field empty',
    submit: 'Send message',
    sending: 'Sending…',
    sentTitle: 'Message sent',
    sentText: 'Thank you. I have your message and your email address.',
    again: 'Send another message',
    failed: "Your message wasn't sent. Try again, or email me instead.",
    busy: 'Too many messages were sent from here just now. Wait a few minutes and try again, or email me instead.',
    unsure: "I couldn't confirm that your message was sent. Check your connection and try again, or email me instead.",
    noScript: 'This form needs JavaScript. You can email me instead.',
  },
} as const;
