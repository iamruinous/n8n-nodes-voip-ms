# n8n-nodes-voip-ms

This is an n8n community node for the [VoIP.ms](https://voip.ms) API. It allows you to interact with VoIP.ms services directly from your n8n workflows.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/reference/license/) workflow automation platform.

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation.

### npm

```bash
npm install n8n-nodes-voip-ms
```

### Docker

Mount the node in your n8n Docker container or add it to your Dockerfile:

```dockerfile
RUN cd /usr/local/lib/node_modules/n8n && npm install n8n-nodes-voip-ms
```

## Operations

| Resource | Operation | Description |
|----------|-----------|-------------|
| SMS | Send | Send an SMS message |

## Credentials

To use this node, you need to configure VoIP.ms API credentials:

1. Log in to your [VoIP.ms Customer Portal](https://voip.ms/m/login.php)
2. Go to **Main Menu > SOAP and REST/JSON API**
3. Enable the API if not already enabled
4. Set an **API Password** (this is separate from your login password)
5. Add your IP address to the **IP Address** whitelist

In n8n, create a new credential of type **VoIP.ms API** and enter:
- **API Username**: Your VoIP.ms account email address
- **API Password**: The API password you set in the portal (not your login password)

## Usage

### Send SMS

Send an SMS message from your VoIP.ms DID:

1. Add the **VoIP.ms** node to your workflow
2. Select **SMS** as the resource and **Send** as the operation
3. Enter your source DID number (must be SMS-enabled in your VoIP.ms account)
4. Enter the destination phone number
5. Enter your message (max 160 characters)

## Compatibility

- Requires n8n version 1.0.0 or later
- Tested with n8n-workflow ~1.70.0

## Resources

- [VoIP.ms API Documentation](https://voip.ms/m/apidocs.php)
- [n8n Community Nodes Documentation](https://docs.n8n.io/integrations/community-nodes/)

## License

MIT
