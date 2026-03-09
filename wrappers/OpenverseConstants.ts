export abstract class Op {
    static deploy_profile = 0x34770958;
    static replace_admin = 0x85736208;
    static request_verification = 0x15716208;
    static profile_init_payload = 0x34770959;
    static global_msg_in = 0x83749082;
    static global_msg_out = 0x38812053;
    static withdraw = 0x99655688;
    static withdraw_out = 0x99655123;
    static upgrade = 0x4f7c5782;

    static update_bio = 0x55716501;
    static update_name = 0x95746401;
    static verify_profile = 0x85736581;
    static update_location = 0x44756594;
    static full_profile_update = 0x77771959;
    static friend_request_out = 0x69456568;
    static friend_request_in = 0x69456569;
    static profile_global_msg_in = 0x58037521;

    static friend_deploy = 0x69456579;
}

export abstract class Addr {
    static mother_address = '0:48594408a22258a66d0d7388ac1c5af5211842c69ba75a7259481b30baeedb98';

    static my_address   = '0:34cc1068eab83640c337e00cd651f0c60278357856b5501d3e1a20cbcb24c604';
    static muis_address = '0:03f2b9a596ade6507f09215117fc865b5bcc23c77831786499552e9e415dd116';

    static my_profile_address   = '0:a95f258640f994b1edc4533156566f14e5c8db15bf6185c72254b102361046ac';
    static muis_profile_address = '0:27cbffb832025c88e5bddd7875c755146304455bfe2416bc4e33723ec8ccd26c';

    static me_to_mui_friendship = '0:68e092962385940d6aa000ae2ddcac0e06ec75e2a2b1ec4b1a504e74c5acf6ff';
    static mui_to_me_friendship = '0:e322374b8c74d2ebebadb49e3f34abf808ad5e52b153f6964280ca6e25831654';
}
