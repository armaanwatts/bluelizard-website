/* BlueLizard public form integrations */
(function () {
  'use strict';

  const FUNCTION_URL = 'https://agrelzfoswxwtuvmjspu.supabase.co/functions/v1/notify-submission';

  const submitToFunction = (type, data) => fetch(FUNCTION_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, data })
  }).then(async (response) => {
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || 'Submission failed');
    return result;
  });

  const setStatus = (element, message, type) => {
    if (!element) return;
    element.textContent = message;
    element.className = `form-status career-form-status is-visible${type ? ` is-${type}` : ''}`;
  };

  const valuesFromForm = (form) => {
    const data = new FormData(form);
    return {
      name: String(data.get('Name') || '').trim(),
      email: String(data.get('Email') || '').trim(),
      college_institute: String(data.get('College / Institute') || '').trim(),
      linkedin_profile: String(data.get('LinkedIn profile') || '').trim(),
      github_profile: String(data.get('GitHub profile') || '').trim(),
      resume_url: String(data.get('Resume / portfolio') || '').trim(),
      role: String(data.get('Role') || '').trim(),
      about: String(data.get('About yourself') || '').trim()
    };
  };

  const careerForm = document.querySelector('.career-form');
  if (careerForm) {
    careerForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();

      const submitButton = careerForm.querySelector('button[type="submit"]');
      const status = careerForm.querySelector('.career-form-status');
      const payload = valuesFromForm(careerForm);

      submitButton.disabled = true;
      submitButton.textContent = 'Sending application…';
      setStatus(status, 'Sending your application securely…', '');

      try {
        await submitToFunction('career', payload);
      } catch (error) {
        console.error('Career application error:', error);
        setStatus(status, 'We could not submit this right now. Please email careers@bluelizard.sbs instead.', 'error');
        submitButton.disabled = false;
        submitButton.textContent = 'Submit application';
        return;
      }

      careerForm.reset();
      setStatus(status, 'Application received. We’ll review it and get back to you by email.', 'success');
      submitButton.disabled = false;
      submitButton.textContent = 'Submit application';
    }, true);
  }

  const contactForm = document.querySelector('#contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();

      const status = document.querySelector('#formStatus');
      const submitButton = contactForm.querySelector('button[type="submit"]');
      const name = document.querySelector('#name')?.value.trim() || '';
      const email = document.querySelector('#email')?.value.trim() || '';
      const company = document.querySelector('#company')?.value.trim() || '';
      const capability = document.querySelector('#service')?.value || '';
      const role = document.querySelector('#budget')?.value || '';
      const message = document.querySelector('#message')?.value.trim() || '';

      if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !capability || message.length < 12) {
        setStatus(status, 'Please complete the highlighted fields before submitting.', 'error');
        return;
      }

      submitButton.disabled = true;
      submitButton.textContent = 'Sending…';
      setStatus(status, 'Sending your enquiry securely…', '');

      try {
        await submitToFunction('enquiry', {
          name,
          email,
          company: company || null,
          capability,
          role: role || null,
          message
        });
      } catch (error) {
        console.error('Website enquiry error:', error);
        setStatus(status, 'We could not submit this right now. Please email Contact@bluelizard.sbs instead.', 'error');
        submitButton.disabled = false;
        submitButton.textContent = 'Request early access';
        return;
      }

      contactForm.reset();
      setStatus(status, 'Thanks — your enquiry is in. We’ll get back to you soon.', 'success');
      submitButton.disabled = false;
      submitButton.textContent = 'Request early access';
    }, true);
  }
})();
