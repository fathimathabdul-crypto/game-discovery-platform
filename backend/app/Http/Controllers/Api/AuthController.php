<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{

    public function register(Request $request)
    {

        $data = $request->validate([

            'name' => 'required',

            'email' => 'required|email|unique:users',

            'password' => 'required|min:6'

        ]);


        $data['password'] = Hash::make($data['password']);


        $user = User::create($data);


        $token = $user->createToken('api')->plainTextToken;


        return [

            'token' => $token,

            'user' => $user

        ];
    }


    public function login(Request $request)
    {

        $data = $request->validate([

            'email' => 'required|email',

            'password' => 'required'

        ]);


        $user = User::where('email',$data['email'])->first();


        if(!$user || !Hash::check($data['password'],$user->password)){

            throw ValidationException::withMessages([

                'email'=>['Invalid credentials']

            ]);

        }


        $token = $user->createToken('api')->plainTextToken;


        return [

            'token'=>$token,

            'user'=>$user

        ];
    }


    public function logout(Request $request)
    {

        $request->user()->tokens()->delete();

        return [

            'message'=>"Logged out"

        ];
    }

}
