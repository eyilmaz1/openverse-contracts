import { Address } from '@ton/core';
import { OpenverseMother } from '../wrappers/OpenverseMother';
import { MotherConfig } from '../wrappers/OpenverseMother';
import { compile, NetworkProvider } from '@ton/blueprint';
import { Addr } from '../wrappers/OpenverseConstants';

export async function run(provider: NetworkProvider) {
    const myAddress = Address.parse(Addr.muis_address);
    
    const profileCode = await compile('OpenverseProfile');
    const friendshipCode =  await compile('OpenverseFriendship');
    const motherCode =  await compile('OpenverseMother');

    const conf: MotherConfig = {
      adminAddress: myAddress,
      profileScCode: profileCode,
      friendshipScCode: friendshipCode
    };

    const openverseMother = provider.open(OpenverseMother.createFromConfig(conf, motherCode));

    const isProfileDeployed = await provider.isContractDeployed(openverseMother.address);
    if (isProfileDeployed) {
        console.log('Contract is already deployed at:', openverseMother.address.toRawString());
        return;
    }

    console.log('Deploying to:', openverseMother.address.toString());
    console.log('Raw Address:', openverseMother.address.toRawString());

    await openverseMother.sendDeploy(provider.sender());
    console.log('Sent Deploy Message...')

    await provider.waitForDeploy(openverseMother.address);
    console.log('Deployment Complete.')
}