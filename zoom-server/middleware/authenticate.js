const querystring = require('querystring');
const axios = require('axios');
const logger = require('../utils/logger');

const loadZoomAccounts = () => {
    try {
        return JSON.parse(process.env.ZOOM_ACCOUNTS || '{}');
    } catch (error) {
        logger.error(`Invalid ZOOM_ACCOUNTS in .env: ${error.message}`);
        return {};
    }
};

const zoomAccounts = loadZoomAccounts();

const generateZoomAccessToken = async(req, res, next) => {

    const account = zoomAccounts[req.body.hostId] || zoomAccounts[process.env.ZOOM_DEFAULT_HOST_ID];

    if (!account) {
        logger.error(`No Zoom account configured for hostId ${req.body.hostId}`);
        return res.status(500).json({
            errorCode: "0",
            errorDetail: "Zoom account is not configured",
            responseData: {},
            status: "ERROR",
            details: "Zoom account is not configured",
            getMessageInfo: "Zoom account is not configured"
        });
    }

    const tokenUrl = `https://zoom.us/oauth/token?grant_type=account_credentials&account_id=${account.accountId}`;
    const authHeader = `Basic ${Buffer.from(`${account.clientId}:${account.clientSecret}`).toString('base64')}`;
    const headers = {
      'Authorization': authHeader,
      'Content-Type': 'application/x-www-form-urlencoded',
    };

      try {
        const response = await axios.post(tokenUrl, querystring.stringify({}), { headers });
        req.zoomAccessToken = response.data.access_token;
      } catch (error) {
        logger.error(`Error getting Zoom access token: ${error.message}`);
        return res.status(502).json({
            errorCode: "0",
            errorDetail: "Could not connect to Zoom",
            responseData: {},
            status: "ERROR",
            details: "Could not connect to Zoom",
            getMessageInfo: "Could not connect to Zoom"
        });
      }

    next();
  };

  module.exports = generateZoomAccessToken;
