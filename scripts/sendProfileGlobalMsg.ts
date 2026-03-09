import { Address } from '@ton/core';
import { OpenverseProfile, ProfileGlobalMsgIn } from '../wrappers/OpenverseProfile';
import { NetworkProvider } from '@ton/blueprint';
import { Addr } from '../wrappers/OpenverseConstants';


export async function run(provider: NetworkProvider) {
    const profileAddress = Address.parse(Addr.my_profile_address); // profile contract address
    const openverseProfile = provider.open(OpenverseProfile.createFromAddress(profileAddress));

    const message: ProfileGlobalMsgIn = {
        message: 'this is a message',
    };

    await openverseProfile.sendProfileGlobalMsgIn(
        provider.sender(),
        message
    );
}
