import axios from 'axios';
import { NetworkProvider } from '@ton/blueprint';
import { Op, Addr } from '../wrappers/OpenverseConstants';

interface ProfileDeployMessage {
  destination: string;
  value: string;
}

interface TonCenterV3Response {
  messages: ProfileDeployMessage[];
}

async function getSentFriendshipRequests(profileAddress: string, opcode: string) {
  const url = 'https://testnet.toncenter.com/api/v3/messages';

  try {
    const response = await axios.get<TonCenterV3Response>(url, {
      params: {
        source: profileAddress,
        opcode: opcode,
        direction: 'out',
        limit: 10,
        offset: 0,
        sort: 'desc'
      },
      headers: {
        'accept': 'application/json'
        // 'X-API-Key': 'YOUR_API_KEY'
      }
    });

    return response.data.messages.map(msg => ({
      to: msg.destination,
      amount: msg.value
    }));

  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("TONCenter API Error:", error.response?.data || error.message);
    } else {
      console.error("Unexpected Error:", error);
    }
    return [];
  }
}

export async function run(provider: NetworkProvider) {

    const opCode = "0x" + Op.friend_request_in.toString(16);

    await getSentFriendshipRequests(Addr.muis_address, opCode).then(requests => {
    console.log("Friend Requests:", requests);
    });
}