import "storage"

// === Mother Messages ===
struct (0x34770958) DeployProfile {
    pType: uint4
    lat: int21
    lon: int21
    isMale: bool
    yob: uint12
    name: bytes52
    bio: Cell<LongHead>
}

struct (0x34770959) ProfileInitPayload {
    lat: int21 // 21
    lon: int21 // 21
    verified: bool // 1
    isMale: bool // 1
    yob: uint12 // 12
    name: bytes52 // 416
    bio: Cell<LongHead>
}

struct (0x85736208) ReplaceAdmin {
    adminAddress: address
}

struct (0x15716208) RequestVerification {
    profileAddress: address
}

struct (0x83749082) GlobalMsgIn {
    ownerAddress: address
    pType: uint4
    message: Cell<LongHead>
}

struct (0x38812053) GlobalMsgOut {
    profileAddress: address
    message: Cell<LongHead>
}

struct (0x99655688) Withdraw {}

struct (0x99655123) WithdrawOut {}

struct (0x4f7c5782) Upgrade {
    newData: cell
    newCode: cell
}

// === Profile Messages ===
struct (0x85736581) VerifyProfile {}

struct (0x77771959) FullProfileUpdate {
    lat: int21?
    lon: int21?
    isMale: bool?
    yob: uint12?
    name: bytes52?
    bio: Cell<LongHead>?
}

struct (0x69456568) FriendRequestOut {
    profileOwnerAddress: address
}
struct (0x69456569) FriendRequestIn {
    ownerAddress: address
}

struct (0x58037521) ProfileGlobalMsgIn {
    message: Cell<LongHead>
}

// === Friendship Messages ===
struct (0x69456579) FriendDeploy {}
