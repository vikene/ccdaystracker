import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { RecentTripsList } from '@/components/dashboard';

type Props = {
    navigation: any;
};

const AllTripsScreen = ({ navigation }: Props) => {
    return (
        <View style={styles.root}>
            <ScrollView contentContainerStyle={styles.content}>
                <RecentTripsList
                    navigation={navigation}
                    limit={0}
                    showHeader={true}
                />
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    root: {
        flex: 1,
    },
    content: {
        flexGrow: 1,
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 24,
    },
});

export default AllTripsScreen;