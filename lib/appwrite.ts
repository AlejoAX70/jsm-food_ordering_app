import { CreateUserParams, SignInParams } from "@/type";
import { Account, Avatars, Client, Databases, ID, Query } from "react-native-appwrite";

export const appwriteConfig = {
    endpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!, // Your Appwrite endpoint
    platform: "com.alejo.foodordering", // Your Appwrite project    
    projectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!, // Your Appwrite project ID
    databaseId: "688fdb4f003a7a08e009",
    userCollectionId: "688fdb910034f9b6c23b",
};

export const cliente = new Client();

cliente
    .setEndpoint(appwriteConfig.endpoint)
    .setProject(appwriteConfig.projectId)
    .setPlatform(appwriteConfig.platform);

export const account = new Account(cliente);
export const databases = new Databases(cliente);

const avatars = new Avatars(cliente);

export const createUser = async ({email, password, name} : CreateUserParams) => {
    try {
        const newAccount = await account.create(ID.unique(), email, password, name);
        if(!newAccount) throw Error;

        await SignInAppWrite({email, password})

        const avatarUrl = await avatars.getInitialsURL(name)

        return await databases.createDocument(
            appwriteConfig.databaseId,
            appwriteConfig.userCollectionId,
            ID.unique(),
            {
                accountId: newAccount.$id,
                email, name, avatar: avatarUrl
            }
        )
    } catch (e) {
        throw new Error(e as string);
    }
}


export const SignInAppWrite = async ({email, password} : SignInParams) => {
    try {
       const session = await account.createEmailPasswordSession(email, password); 
    } catch (e) {
        throw new Error(e as string);
    }
    
}

export const getCurrentUser = async () => {
    try {
        const currentAccount = await account.get();
        if(!currentAccount) throw Error;

        const currentUser = await databases.listDocuments(
            appwriteConfig.databaseId,
            appwriteConfig.userCollectionId,
            [Query.equal('accountId', currentAccount.$id)]
        )

        if(!currentUser) throw Error;

        return currentUser.documents[0];
    } catch (e) {
        console.log(e);
        throw new Error(e as string);
    }
}
