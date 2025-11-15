// const SHOPIFY_API_VERSION = '2025-04';
// const CUSTOM_VARIANT_ID = '47272700477690';

const cartEndpoints = ['/cart/add', '/cart/update', '/cart/change'];

function isCartEndpoint(url) {
  return cartEndpoints.some(endpoint => url.includes(endpoint));
}

async function getStorefrontAccessToken() {
  try {
    const response = await fetch('/apps/callback');
    const data = await response.json();
    if (data) {
      return data;
    } else {
      throw new Error('Access token not found');
    }
  } catch (e) {
    console.error('Failed to fetch access token', e);
    return null;
  }
}

async function getCartToken() {
  try {
    const res = await fetch('/cart.js');
    const data = await res.json();
    return data.token;
  } catch (e) {
    console.error('Failed to get cart token', e);
    return null;
  }
}

async function fetchShopifyCart(cartId, storefrontToken) {
  const query = `
    query cartData($cartId: ID!) {
      cart(id: $cartId) {
        id
        lines(first: 100) {
          nodes {
            id
            quantity
            merchandise {
              ... on ProductVariant {
                id
                title
                sku
                product {
                  title
                  handle
                  metafields(identifiers: [
                    {namespace: "custom", key: "auto_qty"}
                  ]) {
                    namespace
                    key
                    value
                  }
                }
              }
            }
          }
        }
      }
    }
  `;

  const result = await fetch(`/api/${storefrontToken.apiVersion}/graphql.json`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': storefrontToken.accessToken,
    },
    body: JSON.stringify({
      query,
      variables: { cartId }
    })
  });

  const json = await result.json();
  return json.data?.cart || null;
}

async function updateCartLine(variantId, quantity, lineId = null) {
  try {
    if (lineId) {
      await fetch('/cart/change.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: variantId,
          quantity
        })
      });
    } else {
      await fetch('/cart/add.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [{ id: variantId, quantity }]
        })
      });
    }
  } catch (error) {
    console.error('Failed to update custom pallet item in cart:', error);
  }
}

async function handleCartAction() {
  showSpinner();

  const token = await getCartToken();
  if (!token) {
    hideSpinner();
    return;
  }

  const storefrontToken = await getStorefrontAccessToken();
  if (!storefrontToken) {
    console.error('Storefront data is missing');
    hideSpinner();
    return;
  }

  const cartGID = `gid://shopify/Cart/${token}`;
  const cartData = await fetchShopifyCart(cartGID, storefrontToken);

  if (!cartData || !cartData.lines) {
    hideSpinner();
    return;
  }

  let expectedPalletQty = 0;
  let currentCustomLineId = null;
  let currentCustomQty = 0;

  for (const line of cartData.lines.nodes) {
    const variantId = line.merchandise?.id?.split("/").pop();

    if (variantId === storefrontToken.variantId) {
      currentCustomLineId = line.id;
      currentCustomQty = line.quantity;
    } else {
      const metafields = line.merchandise?.product?.metafields || [];
      const autoQtyMeta = metafields.find(mf => mf && mf.key === 'auto_qty');

      if (!autoQtyMeta || isNaN(parseInt(autoQtyMeta.value))) continue;

      const autoQty = parseInt(autoQtyMeta.value);

      if (autoQty > 0) {
        expectedPalletQty += Math.ceil(line.quantity / autoQty);
      }
    }
  }

  if (expectedPalletQty > 0) {
    if (currentCustomQty !== expectedPalletQty) {
      console.log(`Updating custom pallet item to quantity: ${expectedPalletQty}`);
      await updateCartLine(storefrontToken.variantId, expectedPalletQty, currentCustomLineId);
    }
  } else {
    if (currentCustomLineId) {
      console.log(`Removing custom pallet item (no trigger products found)`);
      await updateCartLine(storefrontToken.variantId, 0, currentCustomLineId);
    }
  }

  hideSpinner();
  location.reload();
}

(function interceptCartActions() {
  const originalFetch = window.fetch;
  window.fetch = function (...args) {
    const [resource] = args;
    const url = typeof resource === 'string' ? resource : resource.url;

    return originalFetch.apply(this, args).then(response => {
      if (isCartEndpoint(url)) {
        response.clone().json().then(() => {
          setTimeout(handleCartAction, 50);
        });
      }
      return response;
    });
  };

  const originalOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url, ...rest) {
    this._url = url;
    return originalOpen.call(this, method, url, ...rest);
  };

  const originalSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.send = function (...args) {
    this.addEventListener('load', function () {
      if (isCartEndpoint(this._url)) {
        setTimeout(() => {
          try {
            JSON.parse(this.responseText);
            handleCartAction();
          } catch {}
        }, 50);
      }
    });
    return originalSend.apply(this, args);
  };
})();

function showSpinner() {
  if (document.getElementById('custom-cart-spinner')) return;

  const spinner = document.createElement('div');
  spinner.id = 'custom-cart-spinner';
  spinner.style.position = 'fixed';
  spinner.style.top = 0;
  spinner.style.left = 0;
  spinner.style.width = '100vw';
  spinner.style.height = '100vh';
  spinner.style.backgroundColor = 'rgba(255, 255, 255, 0.75)';
  spinner.style.display = 'flex';
  spinner.style.alignItems = 'center';
  spinner.style.justifyContent = 'center';
  spinner.style.zIndex = 9999;
  spinner.innerHTML = `
    <div style="border: 6px solid #ccc; border-top: 6px solid #000; border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite;"></div>
    <style>
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    </style>
  `;
  document.body.appendChild(spinner);
}

function hideSpinner() {
  const spinner = document.getElementById('custom-cart-spinner');
  if (spinner) spinner.remove();
}
