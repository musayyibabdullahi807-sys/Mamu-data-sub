const https = require("https");

async function getMonnifyToken() {
  const auth = Buffer.from(
    process.env.MONNIFY_API_KEY + ":" + process.env.MONNIFY_SECRET_KEY
  ).toString("base64");

  return new Promise((resolve, reject) => {
    const req = https.request(
      process.env.MONNIFY_BASE_URL + "/api/v1/auth/login",
      {
        method: "POST",
        headers: {
          Authorization: "Basic " + auth,
          "Content-Type": "application/json"
        }
      },
      (res) => {
        let body = "";

        res.on("data", (chunk) => {
          body += chunk;
        });

        res.on("end", () => {
          try {
            const data = JSON.parse(body);

            if (!data.requestSuccessful || !data.responseBody?.accessToken) {
              return reject(
                new Error(data.responseMessage || "Monnify authentication failed")
              );
            }

            resolve(data.responseBody.accessToken);
          } catch (error) {
            reject(error);
          }
        });
      }
    );

    req.on("error", reject);
    req.end();
  });
}

module.exports = {
  getMonnifyToken
};
