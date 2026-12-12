import { useState } from 'react';
import { STATUSES } from '../api/client';

const toDateInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

const empty = { company: '', role: '', status: 'Applied', location: '', jobLink: '', appliedDate: toDateInput(new Date()), followUpDate: '', notes: '' };

/** Used for both "add" and "edit". `initial` is the application being edited, if any. */
export default function ApplicationForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState(
    initial
      ? { ...empty, ...initial, appliedDate: toDateInput(initial.appliedDate), followUpDate: toDateInput(initial.followUpDate) }
      : empty
  );
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Client-side validation gives instant feedback; the server validates again.
  const validate = () => {
    const e = {};
    if (!form.company.trim()) e.company = 'Company is required';
    if (!form.role.trim()) e.role = 'Role is required';
    if (form.jobLink && !/^https?:\/\/\S+\.\S+/.test(form.jobLink)) e.jobLink = 'Enter a valid URL (https://…)';
    if (form.followUpDate && form.appliedDate && form.followUpDate < form.appliedDate) e.followUpDate = 'Follow-up cannot be before applied date';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;
    setSubmitting(true);
    try {
      const { company, role, status, location, jobLink, appliedDate, followUpDate, notes } = form;
      await onSubmit({ company, role, status, location, jobLink, appliedDate, followUpDate: followUpDate || null, notes });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name, label, props = {}) => (
    <label className="field">
      <span>{label}</span>
      <input name={name} value={form[name]} onChange={change} {...props} />
      {errors[name] && <small className="error">{errors[name]}</small>}
    </label>
  );

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h3>{initial ? 'Edit application' : 'Add application'}</h3>
      {serverError && <p className="alert">{serverError}</p>}
      <div className="grid">
        {field('company', 'Company *', { placeholder: 'e.g. Frigga Cloud' })}
        {field('role', 'Role *', { placeholder: 'e.g. Software Developer Intern' })}
        <label className="field">
          <span>Status</span>
          <select name="status" value={form.status} onChange={change}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        {field('location', 'Location', { placeholder: 'Remote / Hyderabad' })}
        {field('jobLink', 'Job link', { placeholder: 'https://…' })}
        {field('appliedDate', 'Applied on', { type: 'date' })}
        {field('followUpDate', 'Follow up on', { type: 'date' })}
      </div>
      <label className="field">
        <span>Notes</span>
        <textarea name="notes" rows="3" value={form.notes} onChange={change} maxLength={1000} placeholder="Interview rounds, contacts, salary…" />
      </label>
      <div className="actions">
        <button type="button" className="btn btn-light" onClick={onCancel}>Cancel</button>
        <button className="btn" disabled={submitting}>{submitting ? 'Saving…' : 'Save'}</button>
      </div>
    </form>
  );
}
