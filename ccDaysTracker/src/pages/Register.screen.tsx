import { Button, Divider, Switch, Image, Input, Dialog } from '@rneui/themed';
import React from 'react';
import {
    ScrollView,
    Text,
    View,
    Alert
} from 'react-native';
import { QueryClient, useMutation, useQuery, useQueryClient } from 'react-query';
import agent from '../../agent';
import { SignupDto } from '../DTOs/incoming/signup.dto';
import { ERROR_CODES } from '../ErrorCodes/errorCodes';
import { MMKVLoader, useMMKVStorage } from 'react-native-mmkv-storage';
import { useStorage } from '../Storage/mmkvStorageUtil';

type Props = {
    navigation: any;
};
const RegisterScreen = ({ navigation }: Props) => {
    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationFn: (signupDto: SignupDto) => agent.Authentication.register(signupDto),
    });
    const [authToken, setAuthToken] = useStorage('authenticationToken', '');
    const [password, setPassword] = React.useState('');
    const [fullName, setFullName] = React.useState('');
    const [email, setEmail] = React.useState('');
    const [isPermanentResident, setIsPermanentResident] = React.useState(false);
    const submit = () => {
        if (fullName === '') {
            Alert.alert('Please enter your full name');
            return;
        }
        if (email === '') {
            Alert.alert('Please enter your email');
            return;
        }
        if (email.indexOf('@') === -1) {
            Alert.alert('Please enter a valid email');
            return;
        }
        if (password.length < 8) {
            Alert.alert('Password must be at least 8 characters');
            return;
        }
        let signupDto: SignupDto = {
            'email': email.toLocaleLowerCase(),
            'password': password,
            'fullName': fullName,
            'IsPermanentResident': isPermanentResident,
        }
        mutation.mutate(signupDto);
    }

    if (mutation.isLoading) {
        return (
            <Dialog isVisible={true} onBackdropPress={() => { }}>
                <Dialog.Loading />
            </Dialog>
        )
    }
    if (mutation.isError) {
        try {
            let message = JSON.parse(JSON.stringify(mutation.error));
            let messageBody = message.response.body;
            if (messageBody.appStatusCode === ERROR_CODES.UserAlreadyExistsException) {
                Alert.alert('User already exists, Please use login.');
            }
            else {
                Alert.alert('Failed creating user, Please try again.');
            }
        }
        catch (err) {
            Alert.alert('Failed creating user, Please try again.');
        }
        finally {
            mutation.reset();
        }
    }
    if (mutation.isSuccess) {
        let data = JSON.parse(JSON.stringify(mutation.data));
        agent.setToken(data["token"]);
        setAuthToken(data["token"]);
        mutation.reset();
        queryClient.resetQueries();
        navigation.navigate('Home');
    }
    return (
        <ScrollView
            contentInsetAdjustmentBehavior="automatic"
        >
            <View style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                marginTop: 15,
            }}
            >
                <Image
                    source={require('../../assets/images/ccLogo.jpg')}
                    style={{ width: 200, height: 200 }}
                ></Image>
            </View>
            <View>

                <Text style={{
                    fontSize: 26,
                    fontWeight: '600',
                    textAlign: 'center',
                }}
                >
                    Register
                </Text>
            </View>
            <View style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
            }}
            >
                <Input placeholder='Full name' inputContainerStyle={{ marginLeft: 15, marginRight: 15, marginTop: 10 }} onChangeText={text => setFullName(text)} />
                <Input placeholder='Email' autoCapitalize='none' inputContainerStyle={{ marginLeft: 15, marginRight: 15, marginTop: 10 }} onChangeText={text => setEmail(text.toLowerCase())} />
                <Input placeholder='Password' autoCapitalize='none' inputContainerStyle={{ marginLeft: 15, marginRight: 15, marginTop: 10 }} secureTextEntry={true} onChangeText={password => setPassword(password)} />
                <View
                    style={{
                        flex: 1,
                        justifyContent: 'center',
                        alignItems: 'center',
                        flexDirection: 'row',
                        gap: 20,
                    }}
                >
                    <Text>Permanent resident ?</Text>
                    <Switch value={isPermanentResident} onValueChange={(value) => setIsPermanentResident(value)} />
                </View>
                <View style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                    flexDirection: 'row',
                    paddingTop: 20,
                }}>
                    <Button
                        title="Register"
                        buttonStyle={{
                            backgroundColor: 'black',
                            borderWidth: 2,
                            borderColor: 'white',
                            borderRadius: 30,
                        }}
                        containerStyle={{
                            width: 200,
                            marginHorizontal: 50,
                            marginVertical: 10,
                        }}
                        titleStyle={{ fontWeight: 'bold' }}
                        onPress={submit}
                    />
                </View>
                <View style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                    flexDirection: 'row',
                    marginTop: 10,
                }}>
                    <Text style={{
                        fontSize: 18,
                        fontWeight: '300',
                        textAlign: 'center',
                    }}
                    >
                        Already having an account?
                    </Text>
                    <Button type="clear" onPress={() => navigation.navigate('Login')}>Login up now!</Button>
                </View>
            </View>
        </ScrollView >
    )
}

export default RegisterScreen;
