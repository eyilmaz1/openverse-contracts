
import { 
    Address, 
    beginCell, 
    Cell, 
    Contract, 
    ContractProvider, 
    Sender,
    contractAddress,
    SendMode,
    toNano
 } from '@ton/core';
import { Op } from './OpenverseConstants';


export type ProfileInitConfig = {
    ownerAddress: Address;
    pType: number;
    motherAddress: Address;
    friendshipScCode: Cell;
};

export type ProfileDataReply = {
    isInitialized: boolean;
    motherAddress: string;
    ownerAddress: string;
    pType: number;
    lat: number | null;
    lon: number | null;
    verified: boolean | null;
    isMale: boolean | null;
    yob: number | null;
    name: string | null;
    bio: string | null;
};

export type FullProfileUpdate = {
    lat?: number;
    lon?: number;
    isMale?: boolean;
    yob?: number;
    name?: string;
    bio?: string;
};

export type ProfileGlobalMsgIn = {
    message: string;
};

export function buildLongCell(longText: string): Cell {
    const encoder = new TextEncoder();
    const longBytes = encoder.encode(longText);
    
    // Pad head to exactly 127 bytes
    const headBytes = Buffer.alloc(127, 0);
    Buffer.from(longBytes.slice(0, 127)).copy(headBytes);
    
    const tailData = longBytes.slice(127, 254);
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

export function openverseProfileConfigToCell(config: ProfileInitConfig): Cell {
    return beginCell()
            .storeAddress(config.ownerAddress)
            .storeInt(config.pType, 4)
            .storeAddress(config.motherAddress)
            .storeRef(config.friendshipScCode)
        .endCell();
};

export class OpenverseProfile implements Contract {
    constructor(
        readonly address: Address, 
        readonly init?: { code: Cell; data: Cell }
    ) {};

    static createFromAddress(address: Address) {
        return new OpenverseProfile(address);
    };

    static createFromConfig(config: ProfileInitConfig, code: Cell, workchain = 0) {
        const data = openverseProfileConfigToCell(config);
        const init = { code, data };
        return new OpenverseProfile(contractAddress(workchain, init), init);
    };

    async sendDeploy(provider: ContractProvider, via: Sender, value: bigint) {
        await provider.internal(via, {
            value,
            sendMode: SendMode.PAY_GAS_SEPARATELY,
            body: beginCell().endCell(),
        });
    };

    // Full Profile Update (all fields optional)
    static fullProfileUpdateMessage(update: FullProfileUpdate): Cell {
        let nameBuffer: Buffer | null = null;
        if (update.name !== undefined) {
            nameBuffer = Buffer.alloc(52);
            nameBuffer.write(update.name);
        }

        const bioCell = update.bio !== undefined ? buildLongCell(update.bio) : null;

        return beginCell()
            .storeUint(Op.full_profile_update, 32)
            .storeMaybeInt(update.lat, 21)
            .storeMaybeInt(update.lon, 21)
            .storeMaybeUint(update.isMale === undefined ? null : (update.isMale ? 1 : 0), 1)
            .storeMaybeUint(update.yob, 12)
            .storeMaybeBuffer(nameBuffer, 52)
            .storeMaybeRef(bioCell)
            .endCell();
    }

    async sendFullProfileUpdate(provider: ContractProvider, via: Sender, update: FullProfileUpdate) {
        await provider.internal(via, {
            sendMode: SendMode.PAY_GAS_SEPARATELY,
            value: toNano("0.03"),
            body: OpenverseProfile.fullProfileUpdateMessage(update),
        });
    }

    // Friend Request Out
    async sendProfileFriendRequestOut(provider: ContractProvider, via: Sender, profileOwnerAddress: Address) {
        await provider.internal(via, {
            sendMode: SendMode.PAY_GAS_SEPARATELY,
            value: toNano("0.04"),
            body: beginCell().storeUint(Op.friend_request_out, 32).storeAddress(profileOwnerAddress).endCell()
        });
    }

    // Friend Request In
    async sendProfileFriendRequestIn(provider: ContractProvider, via: Sender, ownerAddress: Address) {
        await provider.internal(via, {
            sendMode: SendMode.PAY_GAS_SEPARATELY,
            value: toNano("0.035"),
            body: beginCell().storeUint(Op.friend_request_in, 32).storeAddress(ownerAddress).endCell()
        });
    }

    // Profile Global Message In
    static messageBuilder(message: ProfileGlobalMsgIn): Cell {
        const messageCell = buildLongCell(message.message);

        return beginCell()
            .storeUint(Op.profile_global_msg_in, 32)
            .storeRef(messageCell)
            .endCell();
    }

    async sendProfileGlobalMsgIn(provider: ContractProvider, via: Sender, message: ProfileGlobalMsgIn) {
        await provider.internal(via, {
            sendMode: SendMode.PAY_GAS_SEPARATELY,
            value: toNano("0.03"),
            body: OpenverseProfile.messageBuilder(message)
        });
    }

    // Get Profile Data
    async getProfileData(provider: ContractProvider): Promise<ProfileDataReply> {
        const result = await provider.get('get_profile', []);
        const stack = result.stack;
        
        const isInitialized = stack.readBoolean();
        const motherAddress = stack.readAddress().toRawString();
        const ownerAddress = stack.readAddress().toRawString();
        const pType = stack.readNumber();
        
        if (!isInitialized) {
            return { 
                isInitialized, 
                motherAddress, 
                ownerAddress, 
                pType,
                lat: null,
                lon: null,
                verified: null,
                isMale: null,
                yob: null,
                name: null,
                bio: null,
            };
        }
        const lat = stack.readNumberOpt();
        const lon = stack.readNumberOpt();
        const verified = stack.readBooleanOpt();
        const isMale = stack.readBooleanOpt();
        const yob = stack.readNumberOpt();
        const nameBuffer = stack.readBufferOpt();
        const bioCell = stack.readCellOpt();

        const name = nameBuffer ? nameBuffer.toString('utf8').replace(/\0/g, '').trim() : null;

        let bio: string | null = null;
        if (bioCell) {
            const slice = bioCell.beginParse();
            
            // 1. Read the Head (exactly 127 bytes)
            const headBuffer = slice.loadBuffer(127);
            let bioResult = headBuffer.toString('utf8').replace(/\0/g, '');

            // 2. Read the Tail (if storeMaybeRef was true)
            const tailCell = slice.loadMaybeRef();
            if (tailCell) {
                const tailSlice = tailCell.beginParse();
                const tailBuffer = tailSlice.loadBuffer(127);
                bioResult += tailBuffer.toString('utf8').replace(/\0/g, '');
            }

            bio = bioResult.trim();
        }
        
        return {
            isInitialized,
            motherAddress,
            ownerAddress,
            pType,
            lat,
            lon,
            verified,
            isMale,
            yob,
            name,
            bio,
        };
    }
};
