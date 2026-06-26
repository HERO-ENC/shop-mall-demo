const PORTONE_SCRIPT = 'https://cdn.iamport.kr/v1/iamport.js'

export const loadPortone = () =>
  new Promise((resolve, reject) => {
    if (window.IMP) {
      resolve(window.IMP)
      return
    }

    const existing = document.querySelector(`script[src="${PORTONE_SCRIPT}"]`)
    if (existing) {
      existing.addEventListener('load', () => resolve(window.IMP))
      existing.addEventListener('error', () => reject(new Error('Failed to load Portone SDK.')))
      return
    }

    const script = document.createElement('script')
    script.src = PORTONE_SCRIPT
    script.async = true
    script.onload = () => resolve(window.IMP)
    script.onerror = () => reject(new Error('Failed to load Portone SDK.'))
    document.head.appendChild(script)
  })

const buildPayParams = ({
  pg,
  payMethod,
  merchantUid,
  name,
  amount,
  buyerEmail,
  buyerName,
  buyerTel,
  buyerAddr,
  buyerPostcode,
}) => {
  const channelKey = import.meta.env.VITE_PORTONE_CHANNEL_KEY?.trim()
  const envPg = import.meta.env.VITE_PORTONE_PG?.trim()
  const resolvedPg = pg?.trim() || envPg

  const params = {
    pay_method: payMethod,
    merchant_uid: merchantUid,
    name,
    amount,
    buyer_email: buyerEmail,
    buyer_name: buyerName,
    buyer_tel: buyerTel,
    buyer_addr: buyerAddr,
    buyer_postcode: buyerPostcode,
  }

  // Prefer channelKey (Portone recommended). Fall back to pg only when explicitly configured.
  if (channelKey) {
    params.channelKey = channelKey
  } else if (resolvedPg) {
    params.pg = resolvedPg
  }

  return params
}

export const requestPortonePayment = async ({
  impCode,
  pg,
  payMethod = 'card',
  merchantUid,
  name,
  amount,
  buyerEmail,
  buyerName,
  buyerTel,
  buyerAddr,
  buyerPostcode,
}) => {
  const channelKey = import.meta.env.VITE_PORTONE_CHANNEL_KEY?.trim()
  const envPg = import.meta.env.VITE_PORTONE_PG?.trim() || pg?.trim()

  if (!channelKey && !envPg) {
    throw new Error(
      'Portone channel is not configured. Add KG Inicis in Portone console (Payment integration → Test → KG이니시스), then set VITE_PORTONE_PG=html5_inicis.INIpayTest or VITE_PORTONE_CHANNEL_KEY in Client/.env.'
    )
  }

  const IMP = await loadPortone()
  IMP.init(impCode)

  const payParams = buildPayParams({
    pg,
    payMethod,
    merchantUid,
    name,
    amount,
    buyerEmail,
    buyerName,
    buyerTel,
    buyerAddr,
    buyerPostcode,
  })

  return new Promise((resolve, reject) => {
    IMP.request_pay(payParams, (response) => {
      if (response.success) {
        if (!response.imp_uid) {
          reject(new Error('Payment completed but no transaction ID was returned. Please try again.'))
          return
        }
        resolve(response)
        return
      }
      reject(new Error(response.error_msg || 'Payment was cancelled.'))
    })
  })
}

export const isPortoneEnabled = () => Boolean(import.meta.env.VITE_PORTONE_IMP_CODE)

export const getPortoneChannelHint = () => {
  if (import.meta.env.VITE_PORTONE_CHANNEL_KEY?.trim()) {
    return 'channelKey configured'
  }
  if (import.meta.env.VITE_PORTONE_PG?.trim()) {
    return `pg: ${import.meta.env.VITE_PORTONE_PG.trim()}`
  }
  return 'not configured'
}
