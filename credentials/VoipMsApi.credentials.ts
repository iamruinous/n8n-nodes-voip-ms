import type {
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class VoipMsApi implements ICredentialType {
	name = 'voipMsApi';

	displayName = 'VoIP.ms API';

	documentationUrl = 'https://voip.ms/m/apidocs.php';

	properties: INodeProperties[] = [
		{
			displayName: 'API Username',
			name: 'apiUsername',
			type: 'string',
			default: '',
			required: true,
			description: 'Your VoIP.ms account email address',
		},
		{
			displayName: 'API Password',
			name: 'apiPassword',
			type: 'string',
			typeOptions: {
				password: true,
			},
			default: '',
			required: true,
			description:
				'Your VoIP.ms API password (set in Main Menu > SOAP and REST/JSON API)',
		},
	];

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://voip.ms/api/v1/rest.php',
			url: '',
			qs: {
				api_username: '={{$credentials.apiUsername}}',
				api_password: '={{$credentials.apiPassword}}',
				method: 'getBalance',
			},
		},
	};
}
