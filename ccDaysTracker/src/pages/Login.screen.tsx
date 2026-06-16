import { Button, Dialog, Divider, Input } from '@rneui/themed';
import React from 'react';
import {
    Image,
    ScrollView,
    Text,
    View,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation, useQueryClient } from 'react-query';
import agent from '../../agent';
import { LoginDto } from '../DTOs/incoming/login.dto';
import { ERROR_CODES } from '../ErrorCodes/errorCodes';
import { useStorage } from '../Storage/mmkvStorageUtil';

type Props = {
    navigation: any;
};
const LoginScreen = ({ navigation }: Props) => {
    const queryClient = useQueryClient();
    const [authToken, setAuthToken] = useStorage('authenticationToken', '');
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const loginMutation = useMutation({
        mutationFn: (loginDto: LoginDto) => agent.Authentication.login(loginDto.email, loginDto.password),
        onSuccess: (responseData) => {
            const data = JSON.parse(JSON.stringify(responseData));
            const tokenString: string = data.token;
            agent.setToken(tokenString);
            setAuthToken(tokenString);
            queryClient.resetQueries();
            navigation.navigate('Home');
        },
        onError: (error) => {
            try {
                const message = JSON.parse(JSON.stringify(error));
                const messageBody = message.response.body;
                if (messageBody.appStatusCode === ERROR_CODES.InCorrectPasswordException) {
                    Alert.alert('Invalid email or password');
                }
                if (messageBody.appStatusCode === ERROR_CODES.UnauthorizedException) {
                    Alert.alert("Error, unauthorized. Please log in again.");
                }
                if (messageBody.appStatusCode === ERROR_CODES.TokenExpiredException) {
                    Alert.alert("Error, token expired. Please log in again.");
                }
                if (messageBody.appStatusCode === ERROR_CODES.JsonWebTokenException
                    || messageBody.appStatusCode === ERROR_CODES.NotBeforeException) {
                    Alert.alert("Error, token invalid. Please log in again.");
                }
                if (messageBody.appStatusCode === ERROR_CODES.UserDoesNotExistsException) {
                    Alert.alert("Error, user does not exist. Please sign up.");
                }
            }
            catch (e) {
                Alert.alert('Error, unable to reach server. Try again later.');
            }
        },
    })

    const submit = () => {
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
        let loginDto: LoginDto = {
            'email': email.toLocaleLowerCase(),
            'password': password,
        }
        loginMutation.mutate(loginDto);
    }
    if (loginMutation.isLoading) {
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
                    style={{ width: 200, height: 200, alignSelf: 'center', marginTop: 16 }}
                    resizeMode="contain"
                />
                <Text style={{
                    fontSize: 26,
                    fontWeight: '600',
                    textAlign: 'center',
                    marginTop: 8,
                }}>
                    Login
                </Text>
                <View style={{ width: '100%', alignSelf: 'stretch', marginTop: 16 }}>
                    <Input placeholder='Email' autoCapitalize='none' onChangeText={(email) => setEmail(email.toLowerCase())} />
                    <Input placeholder='Password' autoCapitalize='none' secureTextEntry={true} onChangeText={(password) => setPassword(password)} />
                    <Button
                        title="LOG IN"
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
                </View>
                <Divider style={{ marginTop: 15 }} inset={true} insetType={"middle"} />
                <View style={{
                    justifyContent: 'center',
                    alignItems: 'center',
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    marginTop: 15,
                }}>
                    <Text style={{
                        fontSize: 18,
                        fontWeight: '300',
                        textAlign: 'center',
                    }}>
                        Not having a account?
                    </Text>
                    <Button type="clear" onPress={() => navigation.navigate('Register')}>Sign up now!</Button>
                </View>
            </ScrollView>
        </SafeAreaView>
    )
}

export default LoginScreen;
