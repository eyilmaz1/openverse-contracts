import { Address, fromNano } from '@ton/core';
import { OpenverseProfile } from '../wrappers/OpenverseProfile';
import { NetworkProvider } from '@ton/blueprint';
import { Addr } from '../wrappers/OpenverseConstants';

export async function run(provider: NetworkProvider) {
    const openverseProfile = provider.open(
        OpenverseProfile.createFromAddress(
            Address.parse(Addr.my_profile_address) // profile contract address
        )
    );

    const profile = await openverseProfile.getProfileData();
    console.log('profile:');
    console.log(profile)

    const state = await provider.getContractState(openverseProfile.address);
    console.log(`Balance: ${fromNano(state.balance)} TON`);
}