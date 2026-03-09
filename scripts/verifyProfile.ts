
import { Address } from '@ton/core';
import { OpenverseMother } from '../wrappers/OpenverseMother';
import { NetworkProvider } from '@ton/blueprint';
import { Addr } from '../wrappers/OpenverseConstants';

export async function run(provider: NetworkProvider) {

    const motherAddress = Address.parse(Addr.mother_address); // mother contract address

    const openverseMother = provider.open(OpenverseMother.createFromAddress(motherAddress));

    const profileAddress = Address.parse(Addr.my_profile_address); // profile contract address
    
    await openverseMother.sendVerificationRequest(
        provider.sender(),
        profileAddress
    );

}
