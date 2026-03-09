import { Address } from '@ton/core';
import { OpenverseFriendship, FriendshipConfig } from '../wrappers/OpenverseFriendship';
import { NetworkProvider, compile } from '@ton/blueprint';
import { Addr } from '../wrappers/OpenverseConstants';

export async function run(provider: NetworkProvider) {

    // From config addresses
    const friendshipCode =  await compile('OpenverseFriendship');
    const mint = Address.parse('0:e82367a6e5424dcb7ab23dfbbed8c5bd8f8afefb944ceee0abea178dd53d94a2')
    const uint = Address.parse('0:9222bdf8fcd465baf02c09c5ac57dbc6c2acda104816df3c44ea5260af72fa8e')
    const verified = false;

    const config: FriendshipConfig = {
        requestFrom: mint,
        requestTo: uint,
        verified: verified
    }
    
    const openverseFriendship = provider.open(
        OpenverseFriendship.createFromConfig(
            config,
            friendshipCode
        )
    )



    // From friendship address
    //const openverseFriendship = provider.open(
    //    OpenverseFriendship.createFromAddress(
    //        Address.parse(Addr.mui_to_me_friendship)
    //    )
    //);

    const friendship = await openverseFriendship.getFriendship();
    console.log('friendship:', friendship);
}