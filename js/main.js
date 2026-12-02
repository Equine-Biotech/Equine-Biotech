/**
 * Equine Biotech — Main Site Script
 * Handles accessible mobile navigation, progressive video playback,
 * and validated enquiry form submission.
 */
(function () {
  'use strict';

  /* ========================================================================
     1. Accessible Mobile Navigation
     ======================================================================== */
  var menuBtn = document.getElementById('mb');
  var nav = document.getElementById('nv');

  function setMenuOpen(open) {
    if (!menuBtn || !nav) return;
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu';
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var isOpen = !nav.classList.contains('open');
      setMenuOpen(isOpen);
      if (isOpen) {
        var firstLink = nav.querySelector('a');
        if (firstLink) firstLink.focus();
      }
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });

    document.addEventListener('click', function (e) {
      if (
        nav.classList.contains('open') &&
        !nav.contains(e.target) &&
        !menuBtn.contains(e.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  /* ========================================================================
     2. Contact / Enquiry Form Validation & Submission
     ======================================================================== */
  var form = document.getElementById('contactForm');
  var formStatus = document.getElementById('formSuccess');
  var formAlert = document.getElementById('formAlert');
  var submitBtn = document.getElementById('submitBtn');
  var resetBtn = document.getElementById('resetFormBtn');
  var mailtoBtn = document.getElementById('mailtoFallbackBtn');

  var RECIPIENT_EMAIL = 'director@equinebiotech.net';
  var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var formLoadTime = Date.now();
  var isSubmitting = false;
  var lastSubmittedHash = '';

  function setFieldError(inputId, errorId, message) {
    var input = document.getElementById(inputId);
    var errEl = document.getElementById(errorId);
    if (input) {
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
    }
    if (errEl) {
      errEl.textContent = message || '';
    }
  }

  function showFormAlert(message) {
    if (!formAlert) return;
    formAlert.textContent = message || '';
    formAlert.classList.toggle('visible', Boolean(message));
  }

  function validateForm() {
    var valid = true;
    var firstInvalid = null;

    var firstName = document.getElementById('firstName').value.trim();
    var lastName = document.getElementById('lastName').value.trim();
    var email = document.getElementById('email').value.trim();
    var profile = document.getElementById('profile').value;
    var message = document.getElementById('message').value.trim();

    if (firstName.length < 2) {
      setFieldError('firstName', 'firstNameError', 'Please enter your first name.');
      valid = false;
      firstInvalid = firstInvalid || document.getElementById('firstName');
    } else {
      setFieldError('firstName', 'firstNameError', '');
    }

    if (lastName.length < 1) {
      setFieldError('lastName', 'lastNameError', 'Please enter your last name.');
      valid = false;
      firstInvalid = firstInvalid || document.getElementById('lastName');
    } else {
      setFieldError('lastName', 'lastNameError', '');
    }

    if (!EMAIL_REGEX.test(email)) {
      setFieldError('email', 'emailError', 'Please enter a valid email address.');
      valid = false;
      firstInvalid = firstInvalid || document.getElementById('email');
    } else {
      setFieldError('email', 'emailError', '');
    }

    if (!profile) {
      setFieldError('profile', 'profileError', 'Please select your professional profile.');
      valid = false;
      firstInvalid = firstInvalid || document.getElementById('profile');
    } else {
      setFieldError('profile', 'profileError', '');
    }

    if (message.length > 3000) {
      setFieldError(
        'message',
        'messageError',
        'Please keep your enquiry within 3,000 characters.'
      );
      valid = false;
      firstInvalid = firstInvalid || document.getElementById('message');
    } else {
      setFieldError('message', 'messageError', '');
    }

    if (!valid && firstInvalid) {
      firstInvalid.focus();
    }

    return valid;
  }

  function renderStatusCard(options) {
    if (!form || !formStatus) return;

    form.style.display = 'none';
    formStatus.style.display = 'block';
    formStatus.classList.toggle('is-warning', Boolean(options.isWarning));

    var titleEl = document.getElementById('successTitle');
    var mainEl = document.getElementById('successMain');
    var subEl = document.getElementById('successSub');

    if (titleEl) titleEl.textContent = options.title;
    if (mainEl) mainEl.textContent = options.mainText;
    if (subEl) subEl.textContent = options.subText || '';

    if (mailtoBtn) {
      if (options.mailtoUrl) {
        mailtoBtn.href = options.mailtoUrl;
        mailtoBtn.style.display = 'inline-block';
      } else {
        mailtoBtn.style.display = 'none';
      }
    }

    formStatus.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  if (form) {
    ['firstName', 'lastName', 'email', 'profile', 'message'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', function () {
          setFieldError(id, id + 'Error', '');
          showFormAlert('');
        });
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (isSubmitting) return;

      showFormAlert('');

      var honey = document.getElementById('websiteField');
      if (honey && honey.value.trim() !== '') {
        // Silent block for automated spam bots filling hidden fields
        return;
      }

      if (Date.now() - formLoadTime < 1500) {
        showFormAlert('Please review your enquiry details before submitting.');
        return;
      }

      if (!validateForm()) {
        showFormAlert('Please correct the highlighted fields and try again.');
        return;
      }

      var firstName = document.getElementById('firstName').value.trim();
      var lastName = document.getElementById('lastName').value.trim();
      var email = document.getElementById('email').value.trim();
      var profile = document.getElementById('profile').value;
      var message =
        document.getElementById('message').value.trim() ||
        '(No additional query text provided)';

      var submissionHash = [firstName, lastName, email, profile, message].join('|');
      if (submissionHash === lastSubmittedHash) {
        showFormAlert(
          'This exact enquiry has already been submitted in this session. Please modify your message or click "Send another enquiry".'
        );
        return;
      }

      var payload = {
        'First Name': firstName,
        'Last Name': lastName,
        Email: email,
        'Professional Profile': profile,
        'Tell Us More': message,
        _subject:
          'New Enquiry from Equine Biotech Website - ' + firstName + ' ' + lastName,
        _template: 'table',
        _captcha: 'false',
        _honey: ''
      };

      var mailtoUrl =
        'mailto:' +
        RECIPIENT_EMAIL +
        '?subject=' +
        encodeURIComponent(
          'Equine Biotech Enquiry: ' + firstName + ' ' + lastName + ' (' + profile + ')'
        ) +
        '&body=' +
        encodeURIComponent(
          'First Name: ' +
            firstName +
            '\nLast Name: ' +
            lastName +
            '\nEmail: ' +
            email +
            '\nProfessional Profile: ' +
            profile +
            '\n\nEnquiry Details:\n' +
            message +
            '\n'
        );

      if (window.location.protocol === 'file:') {
        renderStatusCard({
          isWarning: true,
          title: 'Local Preview Mode',
          mainText:
            'Automatic server submission is unavailable when opening this page as a local file.',
          subText:
            'Please use your email application below to send your enquiry directly to ' +
            RECIPIENT_EMAIL +
            '.',
          mailtoUrl: mailtoUrl
        });
        return;
      }

      isSubmitting = true;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';

      fetch('https://formsubmit.co/ajax/' + RECIPIENT_EMAIL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      })
        .then(function (response) {
          return response
            .json()
            .catch(function () {
              return {};
            })
            .then(function (data) {
              return { ok: response.ok, data: data };
            });
        })
        .then(function (result) {
          var confirmed =
            result.ok &&
            result.data &&
            (result.data.success === true || result.data.success === 'true');

          if (confirmed) {
            lastSubmittedHash = submissionHash;
            renderStatusCard({
              isWarning: false,
              title: 'Enquiry Received',
              mainText:
                'Thank you for contacting Equine Biotech. Your enquiry has been sent to ' +
                RECIPIENT_EMAIL +
                '.',
              subText: 'Our team will review your message and respond appropriately.',
              mailtoUrl: null
            });
            return;
          }

          var msg = (result.data && result.data.message) || '';
          var needsActivation = msg.indexOf('Activation') !== -1;

          renderStatusCard({
            isWarning: true,
            title: needsActivation
              ? 'Form Activation Required'
              : 'Automatic Submission Incomplete',
            mainText: needsActivation
              ? 'The web form endpoint is awaiting one-time email activation by the site owner.'
              : 'We could not confirm automatic delivery to our server.',
            subText:
              'Please send your enquiry directly to ' +
              RECIPIENT_EMAIL +
              ' using your email application below so nothing is missed.',
            mailtoUrl: mailtoUrl
          });
        })
        .catch(function () {
          renderStatusCard({
            isWarning: true,
            title: 'Network Error - Please Use Email Fallback',
            mainText:
              'We could not reach the submission service due to a network or server error.',
            subText:
              'Your enquiry has not been confirmed as sent. Please click below to send it directly to ' +
              RECIPIENT_EMAIL +
              ' via your email application.',
            mailtoUrl: mailtoUrl
          });
        })
        .finally(function () {
          isSubmitting = false;
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit Enquiry';
        });
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      if (form) {
        form.reset();
        form.style.display = 'block';
      }
      if (formStatus) {
        formStatus.style.display = 'none';
      }
      showFormAlert('');
      formLoadTime = Date.now();
      isSubmitting = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Enquiry';
      }
    });
  }

  /* ========================================================================
     4. Dynamic Copyright Year
     ======================================================================== */
  var yearEl = document.getElementById('copyrightYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
