/* Native Shopify forms are the baseline. JavaScript enhances selection and cart feedback. */
(() => {
  'use strict';
  function init(scope = document) {
    scope.querySelectorAll('[data-menu-toggle]').forEach(button => {
      if (button.dataset.ready) return; button.dataset.ready = '1';
      const menu = document.getElementById(button.getAttribute('aria-controls'));
      button.addEventListener('click', () => { const open = button.getAttribute('aria-expanded') !== 'true'; button.setAttribute('aria-expanded', String(open)); menu.hidden = !open; });
      button.closest('header').addEventListener('keydown', event => { if (event.key === 'Escape') { menu.hidden = true; button.setAttribute('aria-expanded', 'false'); button.focus(); } });
    });
    scope.querySelectorAll('[data-auto-submit]').forEach(select => { if (select.dataset.ready) return; select.dataset.ready = '1'; select.addEventListener('change', () => select.form.requestSubmit()); });
    scope.querySelectorAll('.quantity').forEach(control => {
      if (control.dataset.ready) return; control.dataset.ready = '1';
      const input = control.querySelector('input');
      const change = direction => { const step = Number(input.step) || 1; const minimum = Number(input.min) || 0; const maximum = input.max === '' ? Infinity : Number(input.max); const current = Number(input.value) || minimum; input.value = Math.min(maximum, Math.max(minimum, current + step * direction)); input.dispatchEvent(new Event('change', {bubbles:true})); };
      control.querySelector('[data-quantity-minus]').addEventListener('click', () => change(-1));
      control.querySelector('[data-quantity-plus]').addEventListener('click', () => change(1));
    });
    scope.querySelectorAll('[data-product-rail]').forEach(rail => {
      if (rail.dataset.ready) return; rail.dataset.ready = '1';
      const parent = rail.parentElement; const move = direction => rail.scrollBy({left: direction * (rail.querySelector('.product-card')?.getBoundingClientRect().width + 24 || 350), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
      parent.querySelector('[data-rail-prev]')?.addEventListener('click', () => move(-1)); parent.querySelector('[data-rail-next]')?.addEventListener('click', () => move(1));
    });
    scope.querySelectorAll('[data-product-root]').forEach(root => {
      if (root.dataset.ready) return; root.dataset.ready = '1';
      const variants = JSON.parse(root.querySelector('[data-product-variants]').textContent);
      const labels = JSON.parse(root.querySelector('[data-product-labels]').textContent);
      const form = root.querySelector('[data-product-form]'); const select = root.querySelector('[data-variant-select]');
      const plan = root.querySelector('[data-selling-plan]'); const submit = root.querySelector('[data-add-button]'); const addLabel = root.querySelector('[data-add-label]'); const status = root.querySelector('[data-product-status]');
      const media = id => { if (!root.querySelector(`[data-media-id="${id}"]`)) return; root.querySelectorAll('[data-media-id]').forEach(pane => { pane.hidden = String(pane.dataset.mediaId) !== String(id); if (pane.hidden) pane.querySelectorAll('video').forEach(video => video.pause()); }); root.querySelectorAll('[data-media-target]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mediaTarget === String(id)))); };
      root.querySelectorAll('[data-media-target]').forEach(button => button.addEventListener('click', () => media(button.dataset.mediaTarget)));
      const currentVariant = () => variants.find(variant => String(variant.id) === select.value);
      const updatePrice = () => { const variant = currentVariant(); if (!variant) return; const allocation = variant.plans.find(item => String(item.id) === plan?.value); root.querySelector('[data-product-price]').textContent = allocation?.money || variant.money; const compare = root.querySelector('[data-compare-price]'); compare.textContent = variant.compare; compare.hidden = !!allocation || variant.compare_at_price <= variant.price; };
      const updateVariant = (replaceUrl = true) => {
        const variant = currentVariant(); if (!variant) return;
        submit.disabled = !variant.available; addLabel.textContent = variant.available ? labels.add : labels.sold; status.textContent = '';
        root.querySelector('[data-product-sku]').textContent = variant.sku || ''; root.querySelector('[data-product-weight]').textContent = variant.weight;
        const input = form.querySelector('[name="quantity"]'); input.min = variant.min; input.step = variant.step; input.max = variant.max || ''; input.value = variant.min;
        root.querySelectorAll('[data-variant-id]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.variantId === select.value)));
        if (variant.media_id) media(variant.media_id);
        if (plan) { Array.from(plan.options).forEach(option => { option.disabled = option.value !== '' && !variant.plans.some(item => String(item.id) === option.value); }); if (plan.selectedOptions[0]?.disabled) plan.value = Array.from(plan.options).find(option => !option.disabled)?.value || ''; }
        updatePrice();
        if (replaceUrl) { const url = new URL(location.href); url.searchParams.set('variant', variant.id); history.replaceState({}, '', url); }
      };
      select.addEventListener('change', () => updateVariant()); plan?.addEventListener('change', updatePrice);
      root.querySelectorAll('[data-variant-id]').forEach(button => button.addEventListener('click', () => { select.value = button.dataset.variantId; select.dispatchEvent(new Event('change', {bubbles:true})); }));
      updateVariant(false);
      form.addEventListener('submit', async event => {
        if (!event.submitter || event.submitter.name !== 'add' || !window.fetch) return;
        event.preventDefault(); if (!form.reportValidity()) return;
        submit.disabled = true; addLabel.textContent = labels.adding; status.textContent = '';
        try {
          const data = new FormData(form); data.delete('return_to');
          const response = await fetch(window.teaRoutes.add, {method:'POST',headers:{Accept:'application/json'},body:data});
          const result = await response.json(); if (!response.ok) throw new Error(result.description || result.message || labels.error);
          status.textContent = labels.added;
          const notice = document.querySelector('.cart-notice'); notice.querySelector('[data-cart-message]').textContent = labels.added; notice.hidden = false;
          try { const cartResponse = await fetch(window.teaRoutes.cartJson, {headers:{Accept:'application/json'}}); if (cartResponse.ok) { const cart = await cartResponse.json(); document.querySelectorAll('[data-cart-count]').forEach(node => node.textContent = cart.item_count); } } catch { /* Cart remains committed on Shopify even if count refresh fails. */ }
        } catch (error) { status.textContent = error.message || labels.error; }
        finally { submit.disabled = !currentVariant()?.available; addLabel.textContent = currentVariant()?.available ? labels.add : labels.sold; }
      });
    });
  }
  init(); document.addEventListener('shopify:section:load', event => init(event.target));
  document.querySelector('[data-dismiss-notice]')?.addEventListener('click', () => { document.querySelector('.cart-notice').hidden = true; });
})();
/* Shopify's server decides the related products. */
(() => {
  function loadRecommendations(scope = document) {
    scope.querySelectorAll('[data-recommendations]').forEach(node => {
      if (node.dataset.loaded || !node.dataset.url || !('IntersectionObserver' in window)) return;
      node.dataset.loaded = '1';
      const observer = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting) return; observer.disconnect();
        fetch(node.dataset.url).then(response => response.ok ? response.text() : '').then(html => {
          const result = new DOMParser().parseFromString(html, 'text/html').querySelector('[data-recommendations]');
          if (result?.querySelector('.product-card')) node.replaceChildren(...result.childNodes);
        }).catch(() => {});
      }, {rootMargin: '200px'}); observer.observe(node);
    });
  }
  loadRecommendations(); document.addEventListener('shopify:section:load', event => loadRecommendations(event.target));
})();
