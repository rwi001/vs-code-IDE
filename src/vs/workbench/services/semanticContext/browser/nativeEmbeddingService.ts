/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { IAIService } from '../../../../platform/ai/common/ai.js';
import { INativeEmbeddingService } from '../common/nativeEmbeddingService.js';
import { CancellationToken } from '../../../../base/common/cancellation.js';
import { VSBuffer } from '../../../../base/common/buffer.js';
import { IConfigurationService } from '../../../../platform/configuration/common/configuration.js';

export class NativeEmbeddingServiceClient implements INativeEmbeddingService {
	declare readonly _serviceBrand: undefined;

	constructor(
		@IAIService private readonly aiService: IAIService,
		@IConfigurationService private readonly configurationService: IConfigurationService
	) { }

	private get backendUrl(): string {
		const url = this.configurationService.getValue<string>('cogniai.backendUrl') || 'http://localhost:3000';
		return url.endsWith('/') ? url.slice(0, -1) : url;
	}

	async provideEmbeddings(texts: string[], token: CancellationToken): Promise<VSBuffer[]> {
		const response = await this.aiService.request<{ vectors: number[][] }>(
			`${this.backendUrl}/embeddings`,
			{ texts },
			token
		);

		return (response.vectors || []).map(v =>
			VSBuffer.wrap(new Uint8Array(new Float32Array(v).buffer))
		);
	}
}
