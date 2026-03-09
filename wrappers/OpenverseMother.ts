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

export type MotherConfig = {
    adminAddress: Address;
    profileScCode: Cell;
    friendshipScCode: Cell;
};

export type ProfileInit = {
    pType: number;
    lat: number;
    lon: number;
    isMale: boolean;
    yob: number;
    name: string;
    bio: string;
};

export function buildBioCell(bioText: string): Cell {
    const encoder = new TextEncoder();
    const bioBytes = encoder.encode(bioText);
    
    // Pad head to exactly 127 bytes
    const headBytes = Buffer.alloc(127, 0);
    Buffer.from(bioBytes.slice(0, 127)).copy(headBytes);
    
    const tailData = bioBytes.slice(127, 254);
    let tailCell: Cell | null = null;
    
    if (tailData.length > 0) {
        // Pad tail to exactly 127 bytes
        const tailBytes = Buffer.alloc(127, 0);
        Buffer.from(tailData).copy(tailBytes);
        
        tailCell = beginCell()
            .storeBuffer(tailBytes, 127)
            .endCell();
    }
    
    return beginCell()
        .storeBuffer(headBytes, 127)
        .storeMaybeRef(tailCell)
        .endCell();
}

export function buildProfileInitBody(init: ProfileInit): Cell {
    console.log('Building profile init body with:', init);
    const nameBuffer = Buffer.alloc(52);
    nameBuffer.write(init.name);

    const bioCell = buildBioCell(init.bio)

    return beginCell()
            .storeUint(Op.deploy_profile, 32)
            .storeUint(init.pType, 4)
            .storeInt(init.lat, 21)
            .storeInt(init.lon, 21)
            .storeBit(init.isMale)
            .storeUint(init.yob, 12)
            .storeBuffer(nameBuffer, 52)
            .storeRef(bioCell)
        .endCell()
};

export function openverseMotherConfigToCell(config: MotherConfig): Cell {
    return beginCell()
            .storeAddress(config.adminAddress)
            .storeRef(config.profileScCode)
            .storeRef(config.friendshipScCode)
        .endCell();
};


export class OpenverseMother implements Contract {
    constructor(
        readonly address: Address, 
        readonly init?: { code: Cell; data: Cell }
    ) {};

    static createFromAddress(address: Address) {
        return new OpenverseMother(address);
    };

    static createFromConfig(config: MotherConfig, code: Cell, workchain = 0) {
        const data = openverseMotherConfigToCell(config);
        const init = { code, data };
        return new OpenverseMother(contractAddress(workchain, init), init);
    };

    async sendDeploy(provider: ContractProvider, via: Sender) {
        await provider.internal(via, {
            value: toNano('0.1'),
            sendMode: SendMode.PAY_GAS_SEPARATELY,
            body: beginCell().endCell(),
        });
    };

    // Deploy Profile
    async sendProfileDeploy(provider: ContractProvider, via: Sender, profileInit: ProfileInit) {
        await provider.internal(via, {
            value: toNano('0.1'),
            sendMode: SendMode.PAY_GAS_SEPARATELY,
            body: buildProfileInitBody(profileInit),
        });
    };

    // Verification Request
    async sendVerificationRequest(provider: ContractProvider, via: Sender, profileAddress: Address) {
        const body = beginCell()
                        .storeUint(Op.request_verification, 32)
                        .storeAddress(profileAddress)
                    .endCell();

        await provider.internal(via, {
            value: toNano('0.05'),
            sendMode: SendMode.PAY_GAS_SEPARATELY,
            body,
        });
    }

    // Get Admin
    async getMotherAdmin(provider: ContractProvider) {
        const res = await provider.get('get_mother_admin', []);
        return res.stack.readAddress()
    };
}