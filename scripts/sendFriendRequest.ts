import { Address } from '@ton/core';
import { OpenverseProfile, ProfileInitConfig } from '../wrappers/OpenverseProfile';
import { OpenverseFriendship, FriendshipConfig } from '../wrappers/OpenverseFriendship';
import { NetworkProvider, compile } from '@ton/blueprint';
import { Addr } from '../wrappers/OpenverseConstants';

export async function run(provider: NetworkProvider) {
    const motherAddress = Address.parse(Addr.mother_address);

    const profileCode = await compile('OpenverseProfile');
    const friendshipCode =  await compile('OpenverseFriendship');

    const myProfileAddress = Address.parse(Addr.my_profile_address); // who you are sending request to
    const targetOpenverseProfile = provider.open(OpenverseProfile.createFromAddress(myProfileAddress));

    const sendFrom = provider.sender().address
    if (!sendFrom) {
        console.log('Could not get sender')
        return
    }
    const senderProfileInit: ProfileInitConfig = {
        ownerAddress: sendFrom,
        pType: 1,
        motherAddress: motherAddress,
        friendshipScCode: friendshipCode
    }
    const senderProfileAddress = provider.open(OpenverseProfile.createFromConfig(senderProfileInit, profileCode));

    console.log('requestFrom:', senderProfileAddress.address.toRawString())
    console.log('requestTo:', targetOpenverseProfile.address.toRawString())

    const friendshipInit: FriendshipConfig = {
        requestFrom: senderProfileAddress.address,
        requestTo: targetOpenverseProfile.address,
        verified: false
    }
    const openverseFriendship = provider.open(OpenverseFriendship.createFromConfig(friendshipInit, friendshipCode));
    const isFriendshipDeployed = await provider.isContractDeployed(openverseFriendship.address);
    if (isFriendshipDeployed) {
        console.log('Friendship Contract is already deployed at:', openverseFriendship.address.toRawString());
        return;
    }
    console.log('Raw Friendship Address:', openverseFriendship.address.toRawString());

    await targetOpenverseProfile.sendProfileFriendRequestOut(provider.sender(), myProfileAddress);

}
