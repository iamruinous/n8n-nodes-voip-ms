import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestOptions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
	NodeConnectionType,
} from 'n8n-workflow';
import { NodeApiError } from 'n8n-workflow';

async function voipMsApiRequest(
	this: IExecuteFunctions,
	method: string,
	params: IDataObject = {},
): Promise<IDataObject> {
	const credentials = await this.getCredentials('voipMsApi');

	const qs: IDataObject = {
		api_username: credentials.apiUsername,
		api_password: credentials.apiPassword,
		method,
		...params,
	};

	const options: IHttpRequestOptions = {
		method: 'GET',
		url: 'https://voip.ms/api/v1/rest.php',
		qs,
		json: true,
	};

	const response = (await this.helpers.httpRequest(options)) as IDataObject;

	if (response.status !== 'success') {
		throw new NodeApiError(this.getNode(), response as JsonObject, {
			message: `VoIP.ms API error: ${response.status as string}`,
		});
	}

	return response;
}

export class VoipMs implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'VoIP.ms',
		name: 'voipMs',
		icon: 'file:voip-ms.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Access VoIP.ms API',
		defaults: {
			name: 'VoIP.ms',
		},
		inputs: ['main'] as NodeConnectionType[],
		outputs: ['main'] as NodeConnectionType[],
		credentials: [
			{
				name: 'voipMsApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'SMS',
						value: 'sms',
					},
				],
				default: 'sms',
			},
			// SMS Operations
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['sms'],
					},
				},
				options: [
					{
						name: 'Send',
						value: 'send',
						description: 'Send an SMS message',
						action: 'Send an SMS message',
					},
				],
				default: 'send',
			},
			// SMS Send Parameters
			{
				displayName: 'DID (Source Number)',
				name: 'did',
				type: 'string',
				required: true,
				displayOptions: {
					show: {
						resource: ['sms'],
						operation: ['send'],
					},
				},
				default: '',
				placeholder: '5551234567',
				description: 'Your VoIP.ms DID number to send the SMS from',
			},
			{
				displayName: 'Destination Number',
				name: 'dst',
				type: 'string',
				required: true,
				displayOptions: {
					show: {
						resource: ['sms'],
						operation: ['send'],
					},
				},
				default: '',
				placeholder: '5559876543',
				description: 'The phone number to send the SMS to',
			},
			{
				displayName: 'Message',
				name: 'message',
				type: 'string',
				typeOptions: {
					rows: 4,
				},
				required: true,
				displayOptions: {
					show: {
						resource: ['sms'],
						operation: ['send'],
					},
				},
				default: '',
				description: 'The SMS message content (max 160 characters)',
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const resource = this.getNodeParameter('resource', 0) as string;
		const operation = this.getNodeParameter('operation', 0) as string;

		for (let i = 0; i < items.length; i++) {
			try {
				let responseData: IDataObject;

				if (resource === 'sms') {
					if (operation === 'send') {
						const did = this.getNodeParameter('did', i) as string;
						const dst = this.getNodeParameter('dst', i) as string;
						const message = this.getNodeParameter('message', i) as string;

						responseData = await voipMsApiRequest.call(this, 'sendSMS', {
							did,
							dst,
							message,
						});
					} else {
						throw new NodeApiError(this.getNode(), {}, {
							message: `Unknown operation: ${operation}`,
						});
					}
				} else {
					throw new NodeApiError(this.getNode(), {}, {
						message: `Unknown resource: ${resource}`,
					});
				}

				const executionData = this.helpers.constructExecutionMetaData(
					this.helpers.returnJsonArray(responseData),
					{ itemData: { item: i } },
				);
				returnData.push(...executionData);
			} catch (error) {
				if (this.continueOnFail()) {
					const errorMessage =
						error instanceof Error ? error.message : 'An unknown error occurred';
					const executionErrorData = this.helpers.constructExecutionMetaData(
						this.helpers.returnJsonArray({ error: errorMessage }),
						{ itemData: { item: i } },
					);
					returnData.push(...executionErrorData);
					continue;
				}
				throw error;
			}
		}

		return [returnData];
	}
}
