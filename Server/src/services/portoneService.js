const PORTONE_API = "https://api.iamport.kr";

const getPortoneCredentials = () => ({
  imp_key: process.env.PORTONE_IMP_KEY?.trim() ?? "",
  imp_secret: process.env.PORTONE_IMP_SECRET?.trim() ?? "",
});

export const isPortoneConfigured = () => {
  const { imp_key, imp_secret } = getPortoneCredentials();
  return Boolean(imp_key && imp_secret);
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const sanitizePortoneError = (message) => {
  if (!message) return "Portone API request failed.";

  if (/인증에 실패|API키|imp_key|imp_secret/i.test(message)) {
    return (
      "Portone server authentication failed. " +
      "Set PORTONE_IMP_KEY and PORTONE_IMP_SECRET in Server/.env using the V1 REST API keys " +
      "(Portone admin → Payment integration → API keys → V1 API), then restart the server."
    );
  }

  if (/존재하지 않는 결제정보/i.test(message)) {
    return (
      "Portone could not find this payment. " +
      "If you already paid, click Pay now again to verify the existing payment. " +
      "Otherwise complete the payment in the Portone window."
    );
  }

  return message;
};

const parsePortoneResponse = async (response) => {
  const data = await response.json();
  if (data.code !== 0) {
    const safeMessage = sanitizePortoneError(data.message);
    const error = new Error(safeMessage);
    error.portoneCode = data.code;
    throw error;
  }
  return data.response;
};

export const getPortoneAccessToken = async () => {
  const { imp_key, imp_secret } = getPortoneCredentials();

  if (!imp_key || !imp_secret) {
    throw new Error(
      "Portone REST API credentials are missing. Add PORTONE_IMP_KEY and PORTONE_IMP_SECRET to Server/.env."
    );
  }

  const response = await fetch(`${PORTONE_API}/users/getToken`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imp_key, imp_secret }),
  });

  const tokenResponse = await parsePortoneResponse(response);
  return tokenResponse.access_token;
};

const fetchPortonePayment = async (path) => {
  const accessToken = await getPortoneAccessToken();
  const response = await fetch(`${PORTONE_API}${path}`, {
    headers: { Authorization: accessToken },
  });

  return parsePortoneResponse(response);
};

export const getPortonePayment = async (impUid) => {
  const normalizedImpUid = impUid?.trim();
  if (!normalizedImpUid) {
    throw new Error("imp_uid is required.");
  }

  return fetchPortonePayment(`/payments/${encodeURIComponent(normalizedImpUid)}`);
};

export const findPortonePaymentByMerchantUid = async (merchantUid, status = "paid") => {
  const normalizedMerchantUid = merchantUid?.trim();
  if (!normalizedMerchantUid) {
    throw new Error("merchant_uid is required.");
  }

  return fetchPortonePayment(
    `/payments/find/${encodeURIComponent(normalizedMerchantUid)}/${encodeURIComponent(status)}`
  );
};

export const resolvePortonePayment = async ({ impUid, merchantUid }) => {
  const normalizedImpUid = impUid?.trim();
  const normalizedMerchantUid = merchantUid?.trim();

  if (!normalizedMerchantUid) {
    throw new Error("merchant_uid is required.");
  }

  if (normalizedImpUid) {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        return await getPortonePayment(normalizedImpUid);
      } catch (error) {
        const isLastAttempt = attempt === 2;
        if (!isLastAttempt) {
          await sleep(1000);
          continue;
        }
      }
    }
  }

  return findPortonePaymentByMerchantUid(normalizedMerchantUid, "paid");
};
