import { Address } from '@ton/core';
import { OpenverseMother } from '../wrappers/OpenverseMother';
import { NetworkProvider } from '@ton/blueprint';
import { Addr } from '../wrappers/OpenverseConstants';

export async function run(provider: NetworkProvider) {
    const openverseMother = provider.open(
        OpenverseMother.createFromAddress(
            Address.parse(Addr.mother_address)
        )
    );

    const ownerAddress = await openverseMother.getMotherAdmin();
    console.log('Current owner of the Openverse:', ownerAddress.toRawString());
}