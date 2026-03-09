import "errors"
import "messages"
import "storage"

type AllowedMessage = FriendDeploy

fun onInternalMessage(in: InMessage) {
    if (in.body.isEmpty()) {
        return;
    }

    val msg = lazy AllowedMessage.fromSlice(in.body);

    var storage = lazy FriendshipStorage.load();

    match (msg) {
        FriendDeploy => {
            assert (in.senderAddress == storage.requestTo) throw ERR_EXPECTED_OWNER;
            storage.verified = true;
        }
        else => {
            return;
        }
    }

    storage.save();
}

struct FriendshipDataReply {
    requestFrom: address
    requestTo: address
    verified: bool
}

// === Get Methods ===
get fun get_friendship(): FriendshipDataReply {
    val storage = FriendshipStorage.load();
    return {
        requestFrom: storage.requestFrom,
        requestTo: storage.requestTo,
        verified: storage.verified,
    };
}
