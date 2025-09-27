import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';

void main() => runApp(MyApp());

const API_BASE = 'http://10.0.2.2:4000'; // emulator loopback; change for device

class MyApp extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'ChatRoom',
      home: LoginPage(),
    );
  }
}

class LoginPage extends StatefulWidget { @override _LoginPageState createState() => _LoginPageState(); }
class _LoginPageState extends State<LoginPage> {
  final phoneCtrl = TextEditingController();
  final usernameCtrl = TextEditingController();
  final refCtrl = TextEditingController();
  String msg = '';
  void register() async {
    final phone = phoneCtrl.text.trim();
    final username = usernameCtrl.text.trim();
    final ref = refCtrl.text.trim();
    final res = await http.post(Uri.parse('$API_BASE/api/register'),
      headers: {'Content-Type':'application/json'},
      body: jsonEncode({'phone':phone,'username':username, 'referral': ref.isEmpty?null:ref})
    );
    if(res.statusCode==200){
      final j = jsonDecode(res.body);
      setState(()=> msg = 'registered. referral: '+(j['referralCode']??''));
    } else {
      setState(()=> msg = 'error');
    }
  }
  @override Widget build(BuildContext c) {
    return Scaffold(
      appBar: AppBar(title: Text('ChatRoom - Register')),
      body: Padding(
        padding: EdgeInsets.all(16),
        child: Column(children:[
          TextField(controller: phoneCtrl, decoration: InputDecoration(labelText:'Phone')),
          TextField(controller: usernameCtrl, decoration: InputDecoration(labelText:'Username (<=5)')),
          TextField(controller: refCtrl, decoration: InputDecoration(labelText:'Referral (optional)')),
          SizedBox(height:12),
          ElevatedButton(onPressed: register, child: Text('Register')),
          SizedBox(height:12),
          Text(msg)
        ]),
      ),
    );
  }
}
