import axios from 'axios';
import { NetworkProvider } from '@ton/blueprint';
import { Cell } from '@ton/core';
import { Op, Addr } from '../wrappers/OpenverseConstants';

interface MessageBody {
  body: string;
}

interface GlobalMessages {
  message_content: MessageBody;
}

interface TonCenterV3Response {
  messages: GlobalMessages[];
}

type ParsedGlobalMessage = {
  profileAddress: string;
  message: string;
};

function decodePaddedChunk(buffer: Buffer): string {
  return buffer.toString('utf8').replace(/\0+$/g, '');
}

function parseLongHeadMessage(messageCell: Cell): string {
  const headSlice = messageCell.beginParse();
  const headText = decodePaddedChunk(headSlice.loadBuffer(127));

  let tailText = '';
  const tailCell = headSlice.loadMaybeRef();
  if (tailCell) {
    const tailSlice = tailCell.beginParse();
    tailText = decodePaddedChunk(tailSlice.loadBuffer(127));
  }

  return `${headText}${tailText}`;
}

function parseGlobalMsgOutBoc(boc: string): ParsedGlobalMessage {
  const cleanBoc = boc.trim().replace(/^['"]|['"]$/g, '');
  const normalizedBoc = cleanBoc.replace(/-/g, '+').replace(/_/g, '/');
  const paddedBoc = normalizedBoc.padEnd(Math.ceil(normalizedBoc.length / 4) * 4, '=');

  const [cell] = Cell.fromBoc(Buffer.from(paddedBoc, 'base64'));
  if (!cell) {
    throw new Error('Empty BOC');
  }

  const slice = cell.beginParse();
  const op = Number(slice.loadUint(32));
  if (op !== Op.global_msg_out) {
    throw new Error(`Unexpected opcode: 0x${op.toString(16)}`);
  }

  const profileAddress = slice.loadAddress();
  if (!profileAddress) {
    throw new Error('Missing profile address');
  }

  const longHeadCell = slice.loadRef();
  const message = parseLongHeadMessage(longHeadCell);

  return {
    profileAddress: profileAddress.toRawString(),
    message,
  };
}

async function getGlobalMessages(motherAddress: string, opcode: string) {
  const url = 'https://testnet.toncenter.com/api/v3/messages';

  try {
    const response = await axios.get<TonCenterV3Response>(url, {
      params: {
        source: motherAddress,
        opcode: opcode,
        direction: 'out',
        limit: 500,
        offset: 0,
        sort: 'asc'
      },
      headers: {
        'accept': 'application/json'
      }
    });

    return response.data.messages
      .map(msg => {
        try {
          return parseGlobalMsgOutBoc(msg.message_content.body);
        } catch (error) {
          console.error('Failed to parse GlobalMsgOut BOC:', error);
          return null;
        }
      })
      .filter((parsed): parsed is ParsedGlobalMessage => parsed !== null);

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
    void provider;

    const opCode = "0x" + Op.global_msg_out.toString(16);

    await getGlobalMessages(Addr.mother_address, opCode).then(messages => {
    console.log("Global Messages:", messages);
    });
}
