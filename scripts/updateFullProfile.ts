import { Address } from '@ton/core';
import { OpenverseProfile, FullProfileUpdate } from '../wrappers/OpenverseProfile';
import { NetworkProvider } from '@ton/blueprint';
import { Addr } from '../wrappers/OpenverseConstants';

class Int21Converter {
    private readonly multiplier: number;
    private readonly MAX_VAL = 1048575;
    private readonly MIN_VAL = -1048576;

    constructor(multiplier: number = 1000) {
        this.multiplier = multiplier;
    }

    toFloatToInt21(value: number): number {
        const scaled = Math.round(value * this.multiplier);

        if (scaled > this.MAX_VAL || scaled < this.MIN_VAL) {
            throw new Error(`Scaled value ${scaled} (from ${value}) exceeds 21-bit signed range.`);
        }

        return scaled;
    }
}

export async function run(provider: NetworkProvider) {
    const profileAddress = Address.parse(Addr.my_profile_address); // profile contract address
    const openverseProfile = provider.open(OpenverseProfile.createFromAddress(profileAddress));

    const converter = new Int21Converter(1000);

    // Set a field to `undefined` to skip updating it.
    const fullUpdate: FullProfileUpdate = {
        lat: converter.toFloatToInt21(35.261),
        lon: converter.toFloatToInt21(121.0161),
        yob: 1997,
        bio: 'Updated via FullProfileUpdate message',
    };

    await openverseProfile.sendFullProfileUpdate(
        provider.sender(),
        fullUpdate
    );
}
