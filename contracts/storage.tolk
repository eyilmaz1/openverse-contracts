// === Mother Storage ===
struct MotherStorage {
    adminAddress: address
    profileScCode: cell
    friendshipScCode: cell
}

fun MotherStorage.load() {
    return MotherStorage.fromCell(contract.getData());
}

fun MotherStorage.save(self) {
    contract.setData(self.toCell());
}

// === Profile Storage ===
struct ProfileStorageInit {
    ownerAddress: address
    pType: uint4
    motherAddress: address
    friendshipScCode: cell
}

struct LongTail {
    tail: bytes127
}
struct LongHead {
    head: bytes127
    tail: Cell<LongTail>?
}
struct ProfileStorage {
    motherAddress: address // 267
    ownerAddress: address // 267
    pType: uint4 // 4
    lat: int21 // 21
    lon: int21 // 21
    verified: bool // 1
    isMale: bool // 1
    yob: uint12 // 12
    name: bytes52 // 416
    bio: Cell<LongHead>
    friendshipScCode: cell
}
fun ProfileStorage.save(self) {
    contract.setData(self.toCell());
}

fun loadProfileStorage(): ProfileStorageMaybeNotInitialized {
    return { contractData: contract.getData().beginParse() };
}
struct ProfileStorageMaybeNotInitialized {
    contractData: slice
}
fun ProfileStorageMaybeNotInitialized.isInitialized(self) {
    val refCount = self.contractData.remainingRefsCount();
    return refCount > 1;
}
fun ProfileStorageMaybeNotInitialized.parseNotInitialized(self) {
    return ProfileStorageInit.fromSlice(self.contractData);
}
fun ProfileStorageMaybeNotInitialized.parseInitialized(self) {
    return ProfileStorage.fromSlice(self.contractData);
}

// === Friendship Storage ===
struct FriendshipStorage {
    requestFrom: address
    requestTo: address
    verified: bool
}

fun FriendshipStorage.load() {
    return FriendshipStorage.fromCell(contract.getData());
}

fun FriendshipStorage.save(self) {
    contract.setData(self.toCell());
}
