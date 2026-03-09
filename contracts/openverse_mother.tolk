import "errors"
import "messages"
import "storage"

type TheoreticallyBounceable = DeployProfile | RequestVerification

fun onBouncedMessage(in: InMessageBounced) {
    in.bouncedBody.skipBouncedPrefix();

    val msg = lazy TheoreticallyBounceable.fromSlice(in.bouncedBody);
    match (msg) {
        DeployProfile => {
            return;
        }
        RequestVerification => {
            return;
        }
    }
}

type AllowedMessage =
    | DeployProfile
    | ReplaceAdmin
    | RequestVerification
    | Withdraw
    | GlobalMsgIn
    | Upgrade

fun onInternalMessage(in: InMessage) {
    if (in.body.isEmpty()) {
        return;
    }

    val msg = lazy AllowedMessage.fromSlice(in.body);

    var storage = lazy MotherStorage.load();

    match (msg) {
        DeployProfile => {
            assert (in.valueCoins >= ton("0.095")) throw ERR_INSUFFICIENT_VALUE;

            val initialData = ProfileStorageInit {
                ownerAddress: in.senderAddress,
                pType: msg.pType,
                motherAddress: contract.getAddress(),
                friendshipScCode: storage.friendshipScCode,
            };

            createMessage({
                dest: AutoDeployAddress {
                    workchain: 0,
                    stateInit: ContractState {
                        code: storage.profileScCode,
                        data: initialData.toCell(),
                    },
                },
                value: ton("0.03"),
                bounce: BounceMode.Only256BitsOfBody,
                body: ProfileInitPayload {
                    lat: msg.lat,
                    lon: msg.lon,
                    verified: false,
                    isMale: msg.isMale,
                    yob: msg.yob,
                    name: msg.name,
                    bio: msg.bio,
                },
            })
                .send(SEND_MODE_REGULAR);
            return;
        }
        ReplaceAdmin => {
            assert (in.senderAddress == storage.adminAddress) throw ERR_EXPECTED_ADMIN;

            storage.adminAddress = msg.adminAddress;
            storage.save();
        }
        RequestVerification => {
            assert (in.senderAddress == storage.adminAddress) throw ERR_EXPECTED_ADMIN;

            createMessage({
                dest: msg.profileAddress,
                value: 0,
                bounce: BounceMode.Only256BitsOfBody,
                body: VerifyProfile {},
            })
                .send(SEND_MODE_CARRY_ALL_REMAINING_MESSAGE_VALUE);
        }
        GlobalMsgIn => {
            assert (in.valueCoins >= ton("0.02")) throw ERR_INSUFFICIENT_VALUE;
            val profileAddress = AutoDeployAddress {
                workchain: 0,
                stateInit: ContractState {
                    code: storage.profileScCode,
                    data: ProfileStorageInit {
                        ownerAddress: msg.ownerAddress,
                        pType: msg.pType,
                        motherAddress: contract.getAddress(),
                        friendshipScCode: storage.friendshipScCode,
                    }.toCell(),
                },
            }.calculateAddress();

            assert (in.senderAddress == profileAddress) throw ERR_ADDRESS_MISMATCH;

            createMessage({
                dest: storage.adminAddress,
                value: 0,
                bounce: BounceMode.Only256BitsOfBody,
                body: GlobalMsgOut { profileAddress: in.senderAddress, message: msg.message },
            })
                .send(SEND_MODE_CARRY_ALL_REMAINING_MESSAGE_VALUE);
        }
        Withdraw => {
            assert (in.senderAddress == storage.adminAddress) throw ERR_EXPECTED_ADMIN;
            reserveToncoinsOnBalance(ton("0.05"), RESERVE_MODE_EXACT_AMOUNT);
            createMessage({
                dest: storage.adminAddress,
                value: 0,
                bounce: BounceMode.Only256BitsOfBody,
                body: WithdrawOut {},
            })
                .send(SEND_MODE_CARRY_ALL_BALANCE);
        }
        Upgrade => {
            assert (in.senderAddress == storage.adminAddress) throw ERR_EXPECTED_ADMIN;
            contract.setData(msg.newData);
            contract.setCodePostponed(msg.newCode);
            return;
        }
        else => {
            return;
        }
    }
}

// === Get Methods ===
get fun get_mother_admin(): address {
    val storage = MotherStorage.load();
    return storage.adminAddress;
}
