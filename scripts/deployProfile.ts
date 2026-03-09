import { 
    Address,
} from '@ton/core';

import { 
    OpenverseMother,
    ProfileInit
 } from '../wrappers/OpenverseMother';

import { 
    OpenverseProfile,
} from '../wrappers/OpenverseProfile';

import { NetworkProvider, compile } from '@ton/blueprint';
import { Addr } from '../wrappers/OpenverseConstants';

class Int21Converter {
    private multiplier: number;
    private readonly MAX_VAL = 1048575;  
    private readonly MIN_VAL = -1048576; 

    constructor(multiplier: number = 1000) {
        this.multiplier = multiplier;
    }

    /**
     * FIXED: Returns the actual signed integer.
     * TON's storeInt() will handle the bit conversion.
     */
    toFloatToInt21(value: number): number {
        const scaled = Math.round(value * this.multiplier);

        if (scaled > this.MAX_VAL || scaled < this.MIN_VAL) {
            throw new Error(`Scaled value ${scaled} (from ${value}) exceeds 21-bit signed range.`);
        }

        // REMOVED THE MASK (& 0x1FFFFF)
        // We want to return -122017, not 1975135
        return scaled;
    }

    fromInt21ToFloat(bitVal: number): number {
        // If your source is a TON Cell, it might already be signed,
        // but this logic still works for raw bit values.
        const signExtended = (bitVal << 11) >> 11;
        return signExtended / this.multiplier;
    }
}

export async function run(provider: NetworkProvider) {
    const myAddress = Address.parse(Addr.my_address);

    const motherAddress = Address.parse(Addr.mother_address); // mother contract address

    const openverseMother = provider.open(
        OpenverseMother.createFromAddress(motherAddress)
    );

    const profileCode = await compile('OpenverseProfile');
    const friendshipCode =  await compile('OpenverseFriendship'); 

    const openverseProfile = provider.open(
        OpenverseProfile.createFromConfig({
            ownerAddress: myAddress,
            pType: 1,
            motherAddress: motherAddress,
            friendshipScCode: friendshipCode
        }, profileCode)
    );
    const isProfileDeployed = await provider.isContractDeployed(openverseProfile.address);
    if (isProfileDeployed) {
        console.log('Contract is already deployed at:', openverseProfile.address.toRawString());
        return;
    }

    console.log('Deploying Profile to:', openverseProfile.address.toString());
    console.log('Raw Profile Address:', openverseProfile.address.toRawString());

    const converter = new Int21Converter(1000);

    const lat = 32.268;
    const lon = -147.0167;

    console.log(converter.toFloatToInt21(lat))
    console.log(converter.toFloatToInt21(lon))

    const profile: ProfileInit = {
        pType: 1,
        lat: converter.toFloatToInt21(lat),
        lon: converter.toFloatToInt21(lon),
        isMale: true,
        yob: 2005,
        name: 'Emin',
        bio: 'Hey im just testing.',
    };

    await openverseMother.sendProfileDeploy(provider.sender(), profile);
    console.log('Sent Profile Deploy Message...')

}