import "errors"
import "messages"
import "storage"

type TheoreticallyBounceable = FriendDeploy

fun onBouncedMessage(in: InMessageBounced) {
    in.bouncedBody.skipBouncedPrefix();

    val msg = lazy TheoreticallyBounceable.fromSlice(in.bouncedBody);
    match (msg) {
        FriendDeploy => {
            return;
        }
        else => {
            return;
        }
    }
}

type AllowedMessage =
    | VerifyProfile
    | FullProfileUpdate
    | FriendRequestOut
    | FriendRequestIn
    | ProfileGlobalMsgIn

fun onInternalMessage(in: InMessage): void {
    if (in.body.isEmpty()) {
        return;
    }

    var loadingStorage = loadProfileStorage();
    if (!loadingStorage.isInitialized()) {
        val uninitedSt = loadingStorage.parseNotInitialized();
        assert (in.senderAddress == uninitedSt.motherAddress) throw ERR_EXPECTED_MOTHER;

        val initParams = ProfileInitPayload.fromSlice(in.body);
        val storage: ProfileStorage = {
            motherAddress: uninitedSt.motherAddress,
            ownerAddress: uninitedSt.ownerAddress,
            pType: uninitedSt.pType,
            lat: initParams.lat,
            lon: initParams.lon,
            verified: false,
            isMale: initParams.isMale,
            yob: initParams.yob,
            name: initParams.name,
            bio: initParams.bio,
            friendshipScCode: uninitedSt.friendshipScCode,
        };
        storage.save();
        return;
    }

    assert (in.valueCoins >= ton("0.015")) throw ERR_INSUFFICIENT_VALUE;

    var storage = loadingStorage.parseInitialized();

    val msg = lazy AllowedMessage.fromSlice(in.body);

    match (msg) {
        VerifyProfile => {
            assert (in.senderAddress == storage.motherAddress) throw ERR_EXPECTED_MOTHER;
            storage.verified = true;
        }
        FullProfileUpdate => {
            assert (in.senderAddress == storage.ownerAddress) throw ERR_EXPECTED_OWNER;
            assert (in.valueCoins >= ton("0.02")) throw ERR_INSUFFICIENT_VALUE;

            if (msg.lat != null) {
                storage.lat = msg.lat;
            }
            if (msg.lon != null) {
                storage.lon = msg.lon;
            }
            if (msg.isMale != null) {
                assert (!storage.verified) throw ERR_ALREADY_VERIFIED;
                storage.isMale = msg.isMale;
            }
            if (msg.yob != null) {
                assert (!storage.verified) throw ERR_ALREADY_VERIFIED;
                storage.yob = msg.yob;
            }
            if (msg.name != null) {
                storage.name = msg.name;
            }
            if (msg.bio != null) {
                storage.bio = msg.bio;
            }
        }
        FriendRequestOut => {
            assert (in.senderAddress == storage.ownerAddress) throw ERR_EXPECTED_OWNER;
            assert (in.valueCoins >= ton("0.035")) throw ERR_INSUFFICIENT_VALUE;
            val profileAddress = AutoDeployAddress {
                workchain: 0,
                stateInit: ContractState {
                    code: contract.getCode(),
                    data: ProfileStorageInit {
                        ownerAddress: msg.profileOwnerAddress,
                        pType: storage.pType,
                        motherAddress: storage.motherAddress,
                        friendshipScCode: storage.friendshipScCode,
                    }.toCell(),
                },
            }.calculateAddress();

            createMessage({
                dest: profileAddress,
                value: 0,
                bounce: BounceMode.Only256BitsOfBody,
                body: FriendRequestIn { ownerAddress: storage.ownerAddress },
            })
                .send(SEND_MODE_CARRY_ALL_REMAINING_MESSAGE_VALUE);
        }
        FriendRequestIn => {
            assert (in.valueCoins >= ton("0.03")) throw ERR_INSUFFICIENT_VALUE;

            val fromProfileAddr = AutoDeployAddress {
                workchain: 0,
                stateInit: ContractState {
                    code: contract.getCode(),
                    data: ProfileStorageInit {
                        ownerAddress: msg.ownerAddress,
                        pType: storage.pType,
                        motherAddress: storage.motherAddress,
                        friendshipScCode: storage.friendshipScCode,
                    }.toCell(),
                },
            }.calculateAddress();

            assert (fromProfileAddr == in.senderAddress) throw ERR_ADDRESS_MISMATCH;

            createMessage({
                dest: AutoDeployAddress {
                    workchain: 0,
                    stateInit: ContractState {
                        code: storage.friendshipScCode,
                        data: FriendshipStorage {
                            requestFrom: fromProfileAddr,
                            requestTo: contract.getAddress(),
                            verified: false,
                        }.toCell(),
                    },
                },
                value: 0,
                bounce: BounceMode.Only256BitsOfBody,
                body: FriendDeploy {},
            })
                .send(SEND_MODE_CARRY_ALL_REMAINING_MESSAGE_VALUE);
        }
        ProfileGlobalMsgIn => {
            assert (in.valueCoins >= ton("0.025")) throw ERR_INSUFFICIENT_VALUE;
            assert (in.senderAddress == storage.ownerAddress) throw ERR_EXPECTED_OWNER;
            createMessage({
                dest: storage.motherAddress,
                value: 0,
                bounce: BounceMode.Only256BitsOfBody,
                body: GlobalMsgIn {
                    ownerAddress: storage.ownerAddress,
                    pType: storage.pType,
                    message: msg.message,
                },
            })
                .send(SEND_MODE_CARRY_ALL_REMAINING_MESSAGE_VALUE);
        }
        else => {
            return;
        }
    }
    storage.save();
}

struct ProfileDataReply {
    isInitialized: bool
    motherAddress: address
    ownerAddress: address
    pType: uint4
    lat: int21? = null
    lon: int21? = null
    verified: bool? = null
    isMale: bool? = null
    yob: uint12? = null
    name: bytes52? = null
    bio: Cell<LongHead>? = null
}

// === Get Methods ===
get fun get_profile(): ProfileDataReply {
    var loadingStorage = loadProfileStorage();
    if (!loadingStorage.isInitialized()) {
        val uninitedSt = loadingStorage.parseNotInitialized();
        return {
            isInitialized: false,
            motherAddress: uninitedSt.motherAddress,
            ownerAddress: uninitedSt.ownerAddress,
            pType: uninitedSt.pType,
        };
    }
    val storage = loadingStorage.parseInitialized();
    return {
        isInitialized: true,
        motherAddress: storage.motherAddress,
        ownerAddress: storage.ownerAddress,
        pType: storage.pType,
        lat: storage.lat,
        lon: storage.lon,
        verified: storage.verified,
        isMale: storage.isMale,
        yob: storage.yob,
        name: storage.name,
        bio: storage.bio,
    };
}
