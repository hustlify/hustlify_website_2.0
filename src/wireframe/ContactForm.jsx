import React, { useState } from 'react';

// Same Google Sheet endpoint and field names as the current site.
const ENDPOINT =
  'https://script.google.com/macros/s/AKfycbwhjvRhhq34YejPYo5EJamT57rczcwxDoM3_EkhVHhRO0Nfd7pHcnx3elWjD2q0PSVFeQ/exec';

export default function ContactForm() {
  const [status, setStatus] = useState('idle');

  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus('sending');
    try {
      const response = await fetch(ENDPOINT, { method: 'POST', body: new FormData(form) });
      if (!response.ok) throw new Error(response.status);
      form.reset();
      setStatus('sent');
    } catch {
      setStatus('failed');
    }
  };

  return (
    <form onSubmit={submit}>
      <label>
        Full name
        <input name="name" type="text" autoComplete="name" required />
      </label>
      <label>
        Phone number
        <input name="phoneNumber" type="tel" autoComplete="tel" required />
      </label>
      <label>
        Course
        <select name="service" defaultValue="Sales Course" required>
          <option>Sales Course</option>
        </select>
      </label>
      <label>
        Message
        <textarea name="message" rows={4} required />
      </label>
      <button className="btn main" type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Send message'}
      </button>
      <p role="status">
        {status === 'sent' && 'Message sent. We’ll get back to you soon.'}
        {status === 'failed' && 'Your message wasn’t sent. Please try again, or call or WhatsApp us.'}
      </p>
    </form>
  );
}
