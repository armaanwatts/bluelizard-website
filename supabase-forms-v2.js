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

  const clearErrors = (form) => {
    form.querySelectorAll('.has-error').forEach((field) => field.classList.remove('has-error'));
    form.querySelectorAll('[aria-invalid="true"]').forEach((field) => field.setAttribute('aria-invalid', 'false'));
    form.querySelectorAll('.field-error').forEach((error) => { error.textContent = ''; });
  };

  const failField = (form, status, selector, message) => {
    const field = form.querySelector(selector);
    const wrapper = field?.closest('.field, .career-form-field');
    const error = wrapper?.querySelector('.field-error');
    if (wrapper) wrapper.classList.add('has-error');
    if (field) {
      field.setAttribute('aria-invalid', 'true');
      field.focus();
    }
    if (error) error.textContent = message;
    setStatus(status, message, 'error');
    return false;
  };

  const fileToBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || '').split(',')[1] || '');
    reader.onerror = () => reject(new Error('The PDF could not be read. Please try again.'));
    reader.readAsDataURL(file);
  });

  const valuesFromForm = async (form) => {
    const data = new FormData(form);
    const resumeFile = data.get('Resume PDF');
    let resume_file = null;
    if (resumeFile instanceof File && resumeFile.size > 0) {
      resume_file = {
        filename: resumeFile.name || 'resume.pdf',
        content: await fileToBase64(resumeFile)
      };
    }
    return {
      name: String(data.get('Name') || '').trim(),
      email: String(data.get('Email') || '').trim(),
      college_institute: String(data.get('College / Institute') || '').trim(),
      linkedin_profile: String(data.get('LinkedIn profile') || '').trim(),
      github_profile: String(data.get('GitHub profile') || '').trim(),
      resume_url: String(data.get('Resume / portfolio') || '').trim(),
      resume_file,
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
      let payload;
      clearErrors(careerForm);
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      const urlIsValid = (value) => { try { return Boolean(new URL(value)); } catch { return false; } };

      try {
        payload = await valuesFromForm(careerForm);
      } catch (error) {
        return failField(careerForm, status, '[name="Resume PDF"]', error.message || 'The PDF could not be read.');
      }

      if (payload.name.length < 2) return failField(careerForm, status, '[name="Name"]', 'Enter your full name.');
      if (!emailPattern.test(payload.email)) return failField(careerForm, status, '[name="Email"]', 'Enter a valid email address.');
      if (payload.college_institute.length < 2) return failField(careerForm, status, '[name="College / Institute"]', 'Enter your college or institute.');
      if (!urlIsValid(payload.linkedin_profile)) return failField(careerForm, status, '[name="LinkedIn profile"]', 'Enter a valid LinkedIn profile URL.');
      if (!urlIsValid(payload.github_profile)) return failField(careerForm, status, '[name="GitHub profile"]', 'Enter a valid GitHub profile URL.');
      if (payload.resume_url && !urlIsValid(payload.resume_url)) return failField(careerForm, status, '[name="Resume / portfolio"]', 'Enter a valid public resume or portfolio URL.');
      if (payload.resume_file && !payload.resume_file.filename.toLowerCase().endsWith('.pdf')) return failField(careerForm, status, '[name="Resume PDF"]', 'Upload a PDF file only.');
      if (payload.resume_file && payload.resume_file.content.length > 7000000) return failField(careerForm, status, '[name="Resume PDF"]', 'Your PDF is too large. Please keep it under 5 MB.');
      if (!payload.resume_url && !payload.resume_file) return failField(careerForm, status, '[name="Resume / portfolio"]', 'Add either a resume PDF or a public resume/portfolio link.');
      if (payload.about.length < 20) return failField(careerForm, status, '[name="About yourself"]', 'Tell us about yourself in at least 20 characters.');

      submitButton.disabled = true;
      submitButton.textContent = 'Sending application…';
      setStatus(status, 'Sending your application securely…', '');

      try {
        const result = await submitToFunction('career', payload);
        if (result.emailSent === false) {
          setStatus(status, 'Application saved, but the email alert could not be sent. Please email careers@bluelizard.sbs as a backup.', 'error');
          submitButton.disabled = false;
          submitButton.textContent = 'Submit application';
          return;
        }
      } catch (error) {
        console.error('Career application error:', error);
        setStatus(status, `Application could not be saved: ${error.message || 'unknown server error'}. Please email careers@bluelizard.sbs directly.`, 'error');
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
      clearErrors(contactForm);
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

      if (name.length < 2) return failField(contactForm, status, '#name', 'Enter your name.');
      if (!emailPattern.test(email)) return failField(contactForm, status, '#email', 'Enter a valid work email address.');
      if (!capability) return failField(contactForm, status, '#service', 'Choose the capability you are interested in.');
      if (message.length < 12) return failField(contactForm, status, '#message', 'Tell us what you are building in at least 12 characters.');

      submitButton.disabled = true;
      submitButton.textContent = 'Sending…';
      setStatus(status, 'Sending your enquiry securely…', '');

      try {
        const result = await submitToFunction('enquiry', {
          name,
          email,
          company: company || null,
          capability,
          role: role || null,
          receive_future_updates: contactForm.elements.receive_future_updates?.checked === true,
          message
        });
        if (result.emailSent === false) {
          setStatus(status, 'Enquiry saved, but the email alert could not be sent. Please email Contact@bluelizard.sbs as a backup.', 'error');
          submitButton.disabled = false;
          submitButton.textContent = 'Request early access';
          return;
        }
      } catch (error) {
        console.error('Website enquiry error:', error);
        setStatus(status, `Enquiry could not be saved: ${error.message || 'unknown server error'}. Please email Contact@bluelizard.sbs directly.`, 'error');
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
