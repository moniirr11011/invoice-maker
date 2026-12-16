package com.moniirr.invoicemaker;

import android.Manifest;
import android.content.ContentResolver;
import android.database.Cursor;
import android.provider.ContactsContract;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;

/** Reads names, phone numbers and emails from the phone's contacts (read-only) so the user can import clients. */
@CapacitorPlugin(name = "ContactList", permissions = { @Permission(strings = { Manifest.permission.READ_CONTACTS }, alias = "contacts") })
public class ContactListPlugin extends Plugin {

    @PluginMethod
    public void getAll(PluginCall call) {
        if (getPermissionState("contacts") != PermissionState.GRANTED) {
            requestPermissionForAlias("contacts", call, "permissionDone");
            return;
        }
        load(call);
    }

    @PermissionCallback
    private void permissionDone(PluginCall call) {
        if (getPermissionState("contacts") == PermissionState.GRANTED) {
            load(call);
        } else {
            call.reject("Permission to read contacts was not given");
        }
    }

    private void load(final PluginCall call) {
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    ContentResolver cr = getContext().getContentResolver();
                    Map<String, String> emails = new HashMap<String, String>();
                    Cursor e = cr.query(
                        ContactsContract.CommonDataKinds.Email.CONTENT_URI,
                        new String[] { ContactsContract.CommonDataKinds.Email.CONTACT_ID, ContactsContract.CommonDataKinds.Email.ADDRESS },
                        null, null, null
                    );
                    if (e != null) {
                        while (e.moveToNext()) {
                            String id = e.getString(0);
                            if (id != null && !emails.containsKey(id)) emails.put(id, e.getString(1));
                        }
                        e.close();
                    }
                    Map<String, JSObject> people = new LinkedHashMap<String, JSObject>();
                    Cursor c = cr.query(
                        ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
                        new String[] {
                            ContactsContract.CommonDataKinds.Phone.CONTACT_ID,
                            ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
                            ContactsContract.CommonDataKinds.Phone.NUMBER
                        },
                        null, null, ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME + " COLLATE NOCASE ASC"
                    );
                    if (c != null) {
                        while (c.moveToNext()) {
                            String id = c.getString(0);
                            String name = c.getString(1);
                            if (id == null || name == null || people.containsKey(id)) continue;
                            JSObject o = new JSObject();
                            o.put("name", name);
                            o.put("phone", c.getString(2));
                            String em = emails.get(id);
                            o.put("email", em == null ? "" : em);
                            people.put(id, o);
                        }
                        c.close();
                    }
                    JSArray arr = new JSArray();
                    for (JSObject o : people.values()) arr.put(o);
                    JSObject ret = new JSObject();
                    ret.put("contacts", arr);
                    call.resolve(ret);
                } catch (Exception ex) {
                    call.reject("Could not read contacts: " + ex.getMessage());
                }
            }
        }).start();
    }
}
