import { CheckCircle2, Gavel, RefreshCw, ServerCrash } from 'lucide-react-native';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

import { ENV } from '@/config/env';
import { useHealthCheck } from '@/hooks/use-health-check';

export default function HomeScreen() {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useHealthCheck();

  const handleRefresh = async () => {
    const result = await refetch();
    if (result.data?.status === 'ok') {
      Toast.show({
        type: 'success',
        text1: 'Backend Connected',
        text2: `Environment: ${result.data.environment} (uptime ${result.data.uptime}s)`,
      });
    } else {
      Toast.show({
        type: 'error',
        text1: 'Connection Failed',
        text2: result.error?.message ?? 'Could not reach NestJS server',
      });
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-950 px-6">
      <View className="flex-1 items-center justify-center gap-6">
        <View className="h-20 w-20 items-center justify-center rounded-3xl bg-indigo-500/15 border border-indigo-500/30">
          <Gavel size={40} color="#818cf8" />
        </View>

        <View className="items-center gap-2">
          <Text className="text-3xl font-bold tracking-tight text-white">
            Nilami
          </Text>
          <Text className="text-center text-sm text-slate-400">
            Expo SDK 58 • NativeWind • React Query • Zustand • Socket.IO
          </Text>
        </View>

        <View className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-5 gap-4">
          <View className="flex-row items-center justify-between">
            <Text className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              NestJS API Status
            </Text>
            {isLoading || isFetching ? (
              <ActivityIndicator size="small" color="#818cf8" />
            ) : isError ? (
              <View className="flex-row items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1">
                <ServerCrash size={14} color="#fb7185" />
                <Text className="text-xs font-medium text-rose-400">
                  Offline
                </Text>
              </View>
            ) : (
              <View className="flex-row items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1">
                <CheckCircle2 size={14} color="#34d399" />
                <Text className="text-xs font-medium text-emerald-400">
                  Online ({data?.environment})
                </Text>
              </View>
            )}
          </View>

          <Text className="text-xs text-slate-500" numberOfLines={1}>
            Endpoint: {ENV.API_URL}/health
          </Text>

          {isError && (
            <Text className="text-xs text-rose-400">
              {error instanceof Error
                ? error.message
                : 'Unable to reach backend server'}
            </Text>
          )}

          <Pressable
            onPress={handleRefresh}
            className="flex-row items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 px-4 active:bg-indigo-500"
          >
            <RefreshCw size={16} color="#ffffff" />
            <Text className="text-sm font-semibold text-white">
              Ping Backend & Test Toast
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
