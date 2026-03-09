import { 
    Address, 
    beginCell, 
    Cell, 
    Contract, 
    contractAddress,
    ContractProvider,
    Sender,
    SendMode,
    toNano
} from '@ton/core';
import { Op } from './OpenverseConstants';

export type FriendshipConfig = {
    requestFrom: Address;
    requestTo: Address;
    verified: boolean;
};

export type FriendshipDataReply = {
    requestFrom: string,
    requestTo: string,
    verified: boolean
};

export function openverseFriendshipConfigToCell(config: FriendshipConfig): Cell {
    return beginCell()
            .storeAddress(config.requestFrom)
            .storeAddress(config.requestTo)
            .storeBit(config.verified)
        .endCell();
};

export class OpenverseFriendship implements Contract {
    constructor(
        readonly address: Address, 
        readonly init?: { code: Cell; data: Cell }
    ) {};

    static createFromAddress(address: Address) {
        return new OpenverseFriendship(address);
    };

    static createFromConfig(config: FriendshipConfig, code: Cell, workchain = 0) {
        const data = openverseFriendshipConfigToCell(config);
        const init = { code, data };
        return new OpenverseFriendship(contractAddress(workchain, init), init);
    };

    async sendDeploy(provider: ContractProvider, via: Sender) {
        await provider.internal(via, {
            value: toNano('0.01'),
            sendMode: SendMode.PAY_GAS_SEPARATELY,
            body: beginCell().storeUint(Op.request_verification, 32).endCell(),
        });
    };

    // Get Friendship
    async getFriendship(provider: ContractProvider): Promise<FriendshipDataReply> {
        const res = await provider.get('get_friendship', []);
        const stack = res.stack;
        
        const requestFrom = stack.readAddress().toRawString();
        const requestTo = stack.readAddress().toRawString();
        const verified = stack.readBoolean();

        return {
            requestFrom,
            requestTo,
            verified
        }
    };

}