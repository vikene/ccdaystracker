import { Button, Divider, Switch, Input, Dialog } from '@rneui/themed';
import React from 'react';
import {
    Image,
    ScrollView,
    Text,
    View,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { QueryClient, useMutation, useQuery, useQueryClient } from 'react-query';
import agent from '../../agent';
import { SignupDto } from '../DTOs/incoming/signup.dto';
import { ERROR_CODES } from '../ErrorCodes/errorCodes';
import { useStorage } from '../Storage/mmkvStorageUtil';

type Props = {
    navigation: any;
};
const RegisterScreen = ({ navigation }: Props) => {
    const queryClient = useQueryClient();
    const [authToken, setAuthToken] = useStorage('authenticationToken', '');
    const [password, setPassword] = React.useState('');
    const [fullName, setFullName] = React.useState('');
    const [email, setEmail] = React.useState('');
    const [isPermanentResident, setIsPermanentResident] = React.useState(false);
    const mutation = useMutation({
        mutationFn: (signupDto: SignupDto) => agent.Authentication.register(signupDto),
        onSuccess: (responseData) => {
            const data = JSON.parse(JSON.stringify(responseData));
            agent.setToken(data.token);
            setAuthToken(data.token);
            queryClient.resetQueries();
            navigation.navigate('Home');
        },
        onError: (error) => {
            try {
                const message = JSON.parse(JSON.stringify(error));
                const messageBody = message.response.body;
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
        },
    });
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
    return (
        <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
            <ScrollView
                contentInsetAdjustmentBehavior="automatic"
                contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 16, paddingBottom: 24 }}
                keyboardShouldPersistTaps="handled"
            >
                <Image
                    source={require('../../assets/images/ccLogo.jpg')}
                    style={{ width: 200, height: 200, alignSelf: 'center', marginTop: 8 }}
                    resizeMode="contain"
                />
                <Text style={{
                    fontSize: 26,
                    fontWeight: '600',
                    textAlign: 'center',
                    marginTop: 8,
                }}>
                    Register
                </Text>
                <View style={{ width: '100%', alignSelf: 'stretch', marginTop: 16 }}>
                    <Input placeholder='Full name' onChangeText={text => setFullName(text)} />
                    <Input placeholder='Email' autoCapitalize='none' onChangeText={text => setEmail(text.toLowerCase())} />
                    <Input placeholder='Password' autoCapitalize='none' secureTextEntry={true} onChangeText={password => setPassword(password)} />
                    <View
                        style={{
                            justifyContent: 'center',
                            alignItems: 'center',
                            flexDirection: 'row',
                            gap: 20,
                            marginVertical: 8,
                        }}
                    >
                        <Text>Permanent resident ?</Text>
                        <Switch value={isPermanentResident} onValueChange={(value) => setIsPermanentResident(value)} />
                    </View>
                    <Button
                        title="Register"
                        buttonStyle={{
                            backgroundColor: 'black',
                            borderWidth: 2,
                            borderColor: 'white',
                            borderRadius: 30,
                        }}
                        containerStyle={{
                            width: '70%',
                            maxWidth: 320,
                            alignSelf: 'center',
                            marginVertical: 10,
                        }}
                        titleStyle={{ fontWeight: 'bold' }}
                        onPress={submit}
                    />
                    <View style={{
                        justifyContent: 'center',
                        alignItems: 'center',
                        flexDirection: 'row',
                        flexWrap: 'wrap',
                        marginTop: 10,
                    }}>
                        <Text style={{
                            fontSize: 18,
                            fontWeight: '300',
                            textAlign: 'center',
                        }}>
                            Already having an account?
                        </Text>
                        <Button type="clear" onPress={() => navigation.navigate('Login')}>Login up now!</Button>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    )
}

export default RegisterScreen;
