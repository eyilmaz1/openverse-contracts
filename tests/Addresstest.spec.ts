import { Address } from '@ton/core';
import { compile } from '@ton/blueprint';
import { OpenverseMother } from '../wrappers/OpenverseMother';
import { MotherConfig, OpenverseName } from '../wrappers/OpenverseMother';

describe('Address Checker', () => {
    it('should predict the contract address', async () => {
        // compiled sc
        const motherCode = await compile('OpenverseMother');
        const profileCode = await compile('OpenverseProfile');

        // conf variables
        const ownerAddress = Address.parse('0QAD8rmllq3mUH8JIVEX_IZbW8wjx3gxeGSZVS6eQV3RFuix');
        console.log('Owner Address:', ownerAddress.toString());
        console.log('Owner Raw Address:', ownerAddress.toRawString());
        console.log('Owner Testnet Address:', ownerAddress.toString({testOnly: true, bounceable: false}));
        const name: OpenverseName = {name: "emin"};
        
        // config
        const conf : MotherConfig = {
            owner_address: ownerAddress,
            name: name,
            profile_sc_code: profileCode
          };

        // creating the contract
        const contract = OpenverseMother.createFromConfig(conf, motherCode);
        
        console.log('Contract Address:', contract.address.toString());
        console.log('Contract Raw Address:', contract.address.toRawString());
        console.log('Contract Testnet Address:', contract.address.toString({testOnly: true, bounceable: false}));
    });
});